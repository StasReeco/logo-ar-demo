package expo.modules.arvideo

import android.graphics.SurfaceTexture
import android.view.Surface
import android.view.TextureView
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.google.ar.core.Config
import io.github.sceneview.ar.ARSceneView
import io.github.sceneview.math.Rotation
import io.github.sceneview.math.Size

@Composable
internal fun ArVideoScene(state: ArVideoState, controller: ArVideoController) {
  key(state.sessionKey) {
    Box(modifier = Modifier.fillMaxSize()) {
      ARSceneView(
        modifier = Modifier.fillMaxSize(),
        planeRenderer = false,
        planeFindingMode = Config.PlaneFindingMode.DISABLED,
        focusMode = Config.FocusMode.AUTO,
        sessionConfiguration = { session, config -> controller.configure(session, config) },
        onSessionCreated = { session -> controller.onSessionCreated(session) },
        onSessionFailed = { exception -> controller.onSessionFailed(exception) },
        onTrackingFailureChanged = { reason -> controller.onTrackingFailureChanged(reason) },
        onSessionUpdated = { _, frame -> controller.onFrame(frame) },
        permissionHandler = controller.permissionHandler
      ) {
        state.anchored.forEach { video ->
          key(video.id, video.image) {
            AugmentedImageNode(augmentedImage = video.image) {
              VideoNode(
                player = video.player.mediaPlayer,
                size = Size(video.width, video.height),
                rotation = Rotation(x = -90f)
              )
            }
          }
        }
      }
      state.floating?.let { video ->
        key(video.id) {
          FloatingPlayer(video = video, bottomInset = state.floatingBottomInset)
        }
      }
    }
  }
}

@Composable
private fun FloatingPlayer(video: FloatingVideo, bottomInset: Float) {
  val shape = RoundedCornerShape(22.dp)
  Box(
    modifier = Modifier
      .fillMaxSize()
      .padding(bottom = bottomInset.dp),
    contentAlignment = Alignment.BottomCenter
  ) {
    AndroidView(
      modifier = Modifier
        .fillMaxWidth(0.86f)
        .widthIn(max = 360.dp)
        .aspectRatio(1f / video.aspect)
        .clip(shape)
        .border(1.dp, Color.White.copy(alpha = 0.35f), shape),
      factory = { context ->
        TextureView(context).apply {
          surfaceTextureListener = FloatingSurfaceListener(video.player)
        }
      }
    )
  }
}

private class FloatingSurfaceListener(
  private val player: ArVideoPlayer
) : TextureView.SurfaceTextureListener {
  private var surface: Surface? = null

  override fun onSurfaceTextureAvailable(texture: SurfaceTexture, width: Int, height: Int) {
    val created = Surface(texture)
    surface = created
    player.attachSurface(this, created)
  }

  override fun onSurfaceTextureSizeChanged(texture: SurfaceTexture, width: Int, height: Int) = Unit

  override fun onSurfaceTextureDestroyed(texture: SurfaceTexture): Boolean {
    player.detachSurface(this)
    surface?.release()
    surface = null
    return true
  }

  override fun onSurfaceTextureUpdated(texture: SurfaceTexture) = Unit
}
