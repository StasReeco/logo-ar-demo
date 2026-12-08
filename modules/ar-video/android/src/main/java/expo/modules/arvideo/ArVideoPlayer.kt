package expo.modules.arvideo

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.net.Uri
import android.view.Surface

class ArVideoPlayer(
  context: Context,
  val uri: String,
  private val onPrepared: () -> Unit,
  private val onError: (String) -> Unit
) {
  val mediaPlayer = MediaPlayer()
  var isPrepared = false
    private set
  var surfaceOwner: Any? = null
  private var wantsPlayback = false
  private var isReleased = false

  init {
    mediaPlayer.setAudioAttributes(
      AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_MOVIE)
        .build()
    )
    mediaPlayer.isLooping = true
    mediaPlayer.setOnPreparedListener {
      isPrepared = true
      if (wantsPlayback) {
        it.start()
      }
      onPrepared()
    }
    mediaPlayer.setOnErrorListener { _, what, extra ->
      onError("Video playback error ($what, $extra)")
      true
    }
    runCatching {
      mediaPlayer.setDataSource(context, Uri.parse(uri))
      mediaPlayer.prepareAsync()
    }.onFailure {
      onError(it.message ?: "Unable to open video")
    }
  }

  val aspect: Float
    get() {
      val width = if (isPrepared) mediaPlayer.videoWidth else 0
      val height = if (isPrepared) mediaPlayer.videoHeight else 0
      return if (width > 0 && height > 0) height.toFloat() / width.toFloat() else 9f / 16f
    }

  fun play() {
    wantsPlayback = true
    if (isPrepared && !isReleased && !mediaPlayer.isPlaying) {
      mediaPlayer.start()
    }
  }

  fun pause() {
    wantsPlayback = false
    if (isPrepared && !isReleased && mediaPlayer.isPlaying) {
      mediaPlayer.pause()
    }
  }

  fun setMuted(muted: Boolean) {
    if (isReleased) return
    val volume = if (muted) 0f else 1f
    mediaPlayer.setVolume(volume, volume)
  }

  fun attachSurface(owner: Any, surface: Surface?) {
    if (isReleased) return
    surfaceOwner = owner
    mediaPlayer.setSurface(surface)
  }

  fun detachSurface(owner: Any) {
    if (isReleased || surfaceOwner !== owner) return
    surfaceOwner = null
    mediaPlayer.setSurface(null)
  }

  fun release() {
    if (isReleased) return
    isReleased = true
    mediaPlayer.release()
  }
}
