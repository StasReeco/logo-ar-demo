package expo.modules.arvideo

import android.content.Context
import android.graphics.Bitmap
import com.google.ar.core.AugmentedImage
import com.google.ar.core.AugmentedImageDatabase
import com.google.ar.core.Config
import com.google.ar.core.Frame
import com.google.ar.core.Session
import com.google.ar.core.TrackingFailureReason
import com.google.ar.core.TrackingState
import com.google.ar.core.exceptions.CameraNotAvailableException
import com.google.ar.core.exceptions.ImageInsufficientQualityException
import com.google.ar.core.exceptions.UnavailableDeviceNotCompatibleException
import io.github.sceneview.ar.ARPermissionHandler
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class ArVideoController(
  private val context: Context,
  private val state: ArVideoState,
  val permissionHandler: ARPermissionHandler?,
  private val emit: (event: String, payload: Map<String, Any?>) -> Unit
) {
  private data class TargetStatus(val id: String, val status: String, val message: String?)

  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
  private val players = linkedMapOf<String, ArVideoPlayer>()
  private val images = mutableMapOf<String, AugmentedImage>()
  private val trackingStates = mutableMapOf<String, Boolean>()
  private val playbackModes = mutableMapOf<String, String>()
  private val nodeSurfaceOwner = Any()
  private var targets: List<ArVideoTarget> = emptyList()
  private var signature = ""
  private var bitmaps: List<Pair<ArVideoTarget, Bitmap>>? = null
  private var session: Session? = null
  private var database: AugmentedImageDatabase? = null
  private var databaseSession: Session? = null
  private var loadJob: Job? = null
  private var databaseJob: Job? = null
  private var activeId: String? = null
  private var anchorMode = AnchorMode.PINNED
  private var muted = false
  private var sessionState = ""

  fun setTargets(list: List<ArVideoTarget>) {
    val nextSignature = list.joinToString(",") { "${it.id}|${it.imageUri}|${it.videoUri}|${it.widthMeters}" }
    if (nextSignature == signature) return
    signature = nextSignature
    targets = list
    syncPlayers()
    loadBitmaps()
  }

  fun setAnchorMode(mode: AnchorMode) {
    if (anchorMode == mode) return
    anchorMode = mode
    refreshPlayback()
  }

  fun setMuted(value: Boolean) {
    muted = value
    players.values.forEach { it.setMuted(value) }
  }

  fun setFloatingBottomInset(inset: Float) {
    state.floatingBottomInset = inset
  }

  fun resetSession() {
    clearTracking()
    state.sessionKey += 1
  }

  fun release() {
    scope.cancel()
    state.anchored.clear()
    state.floating = null
    players.values.forEach { it.release() }
    players.clear()
  }

  fun configure(session: Session, config: Config) {
    val current = database
    if (current != null && databaseSession === session) {
      config.augmentedImageDatabase = current
    }
  }

  fun onSessionCreated(created: Session) {
    session = created
    database = null
    databaseSession = null
    emitSessionState("initializing")
    clearTracking()
    buildDatabase()
  }

  fun onSessionFailed(exception: Exception) {
    when (exception) {
      is UnavailableDeviceNotCompatibleException -> emitSessionState("unsupported", "ARCore is not supported on this device")
      is CameraNotAvailableException -> emitSessionState("failed", "cameraUnavailable")
      is SecurityException -> emitSessionState("failed", "cameraUnauthorized")
      else -> emitSessionState("failed", exception.message ?: exception.javaClass.simpleName)
    }
  }

  fun onTrackingFailureChanged(reason: TrackingFailureReason?) {
    if (reason == null || reason == TrackingFailureReason.NONE) {
      if (sessionState.startsWith("limited")) {
        emitSessionState("running")
      }
      return
    }
    emitSessionState("limited", camelCase(reason.name))
  }

  fun onFrame(frame: Frame) {
    if (sessionState.startsWith("initializing") && frame.camera.trackingState == TrackingState.TRACKING) {
      emitSessionState("running")
    }
    frame.getUpdatedTrackables(AugmentedImage::class.java).forEach { image ->
      val id = image.name ?: return@forEach
      images[id] = image
      val isTracked = image.trackingState == TrackingState.TRACKING &&
        image.trackingMethod == AugmentedImage.TrackingMethod.FULL_TRACKING
      updateTracking(id, isTracked)
    }
  }

  private fun syncPlayers() {
    val wanted = targets.associateBy { it.id }
    val iterator = players.entries.iterator()
    while (iterator.hasNext()) {
      val (id, player) = iterator.next()
      if (wanted[id]?.videoUri != player.uri) {
        removeAnchored(id, player)
        if (state.floating?.id == id) {
          state.floating = null
        }
        player.release()
        playbackModes.remove(id)
        iterator.remove()
      }
    }
    targets.forEach { target ->
      if (players.containsKey(target.id)) return@forEach
      players[target.id] = ArVideoPlayer(
        context = context,
        uri = target.videoUri,
        onPrepared = { refreshPlayback() },
        onError = { message -> emitTargetStatus(target.id, "failed", message) }
      ).also { it.setMuted(muted) }
    }
  }

  private fun loadBitmaps() {
    loadJob?.cancel()
    val list = targets
    list.forEach { emitTargetStatus(it.id, "loading") }
    loadJob = scope.launch {
      val loaded = list.mapNotNull { target ->
        val result = withContext(Dispatchers.IO) {
          runCatching { BitmapLoader.load(context, target.imageUri) }
        }
        result.fold(
          onSuccess = { target to it },
          onFailure = {
            emitTargetStatus(target.id, "failed", it.message ?: "Unable to load image")
            null
          }
        )
      }
      bitmaps = loaded
      buildDatabase()
    }
  }

  private fun buildDatabase() {
    val live = session ?: return
    val entries = bitmaps ?: return
    databaseJob?.cancel()
    databaseJob = scope.launch {
      val (built, statuses) = withContext(Dispatchers.Default) {
        val db = AugmentedImageDatabase(live)
        val results = entries.map { (target, bitmap) ->
          try {
            db.addImage(target.id, bitmap, target.widthMeters.toFloat())
            TargetStatus(target.id, "ready", null)
          } catch (error: ImageInsufficientQualityException) {
            TargetStatus(target.id, "lowQuality", "Not enough visual detail to track this image")
          } catch (error: Exception) {
            TargetStatus(target.id, "failed", error.message ?: "Unable to register image")
          }
        }
        db to results
      }
      statuses.forEach { emitTargetStatus(it.id, it.status, it.message) }
      database = built
      databaseSession = live
      clearTracking()
      runCatching {
        live.configure(live.config.apply { augmentedImageDatabase = built })
      }.onFailure {
        emitSessionState("failed", it.message ?: "Unable to configure AR session")
      }
    }
  }

  private fun updateTracking(id: String, isTracked: Boolean) {
    if (trackingStates[id] == isTracked) return
    trackingStates[id] = isTracked
    if (isTracked) {
      activeId = id
    }
    emit("onTrackingChange", mapOf("id" to id, "isTracked" to isTracked))
    refreshPlayback()
  }

  private fun clearTracking() {
    images.clear()
    trackingStates.clear()
    activeId = null
    refreshPlayback()
  }

  private fun refreshPlayback() {
    targets.forEach { target ->
      val id = target.id
      val player = players[id] ?: return@forEach
      val image = images[id]
      when {
        trackingStates[id] == true && image != null && player.isPrepared -> {
          if (state.floating?.id == id) {
            state.floating = null
          }
          if (state.anchored.none { it.id == id && it.image == image }) {
            state.anchored.removeAll { it.id == id }
            val width = image.extentX.takeIf { it > 0f } ?: target.widthMeters.toFloat()
            player.surfaceOwner = nodeSurfaceOwner
            state.anchored.add(AnchoredVideo(id, image, player, width, width * player.aspect))
          }
          player.play()
          setPlaybackMode(id, "anchored")
        }
        anchorMode == AnchorMode.DETACH && id == activeId && trackingStates[id] == false && player.isPrepared -> {
          removeAnchored(id, player)
          if (state.floating?.id != id) {
            state.floating = FloatingVideo(id, player, player.aspect)
          }
          player.play()
          setPlaybackMode(id, "floating")
        }
        else -> {
          removeAnchored(id, player)
          if (state.floating?.id == id) {
            state.floating = null
          }
          player.pause()
          setPlaybackMode(id, "paused")
        }
      }
    }
  }

  private fun removeAnchored(id: String, player: ArVideoPlayer) {
    if (state.anchored.none { it.id == id }) return
    player.detachSurface(nodeSurfaceOwner)
    state.anchored.removeAll { it.id == id }
  }

  private fun setPlaybackMode(id: String, mode: String) {
    if (playbackModes.getOrDefault(id, "paused") == mode) return
    playbackModes[id] = mode
    emit("onPlaybackChange", mapOf("id" to id, "mode" to mode))
  }

  private fun emitTargetStatus(id: String, status: String, message: String? = null) {
    emit("onTargetStatusChange", mapOf("id" to id, "status" to status, "message" to message))
  }

  private fun emitSessionState(value: String, reason: String? = null) {
    val key = "$value|${reason.orEmpty()}"
    if (key == sessionState) return
    sessionState = key
    emit("onSessionStateChange", mapOf("state" to value, "reason" to reason))
  }

  private fun camelCase(name: String): String {
    val parts = name.lowercase().split("_")
    return parts.first() + parts.drop(1).joinToString("") { part -> part.replaceFirstChar { it.uppercase() } }
  }
}
