package expo.modules.arvideo

import android.content.Context
import androidx.activity.ComponentActivity
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import io.github.sceneview.ar.ActivityARPermissionHandler

class ArVideoView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override val shouldUseAndroidLayout = true

  private val onSessionStateChange by EventDispatcher()
  private val onTargetStatusChange by EventDispatcher()
  private val onTrackingChange by EventDispatcher()
  private val onPlaybackChange by EventDispatcher()

  private val state = ArVideoState()

  private val controller = ArVideoController(
    context = context,
    state = state,
    permissionHandler = (appContext.currentActivity as? ComponentActivity)?.let { ActivityARPermissionHandler(it) },
    emit = ::dispatch
  )

  private val composeView = ComposeView(context).apply {
    setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnDetachedFromWindow)
    setContent {
      ArVideoScene(state = state, controller = controller)
    }
  }

  init {
    addView(composeView, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
  }

  fun setTargets(targets: List<ArVideoTarget>) = controller.setTargets(targets)

  fun setAnchorMode(mode: AnchorMode) = controller.setAnchorMode(mode)

  fun setMuted(muted: Boolean) = controller.setMuted(muted)

  fun setFloatingBottomInset(inset: Float) = controller.setFloatingBottomInset(inset)

  fun resetSession() = controller.resetSession()

  fun release() {
    controller.release()
    composeView.disposeComposition()
  }

  private fun dispatch(event: String, payload: Map<String, Any?>) {
    val body = payload.mapNotNull { (key, value) -> value?.let { key to it } }.toMap()
    when (event) {
      "onSessionStateChange" -> onSessionStateChange(body)
      "onTargetStatusChange" -> onTargetStatusChange(body)
      "onTrackingChange" -> onTrackingChange(body)
      "onPlaybackChange" -> onPlaybackChange(body)
    }
  }
}
