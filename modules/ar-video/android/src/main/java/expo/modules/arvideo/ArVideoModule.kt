package expo.modules.arvideo

import com.google.ar.core.ArCoreApk
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ArVideoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ArVideo")

    Function("isSupported") {
      val context = appContext.reactContext ?: return@Function false
      !ArCoreApk.getInstance().checkAvailability(context).isUnsupported
    }

    View(ArVideoView::class) {
      Events("onSessionStateChange", "onTargetStatusChange", "onTrackingChange", "onPlaybackChange")

      Prop("targets") { view: ArVideoView, targets: List<ArVideoTarget> ->
        view.setTargets(targets)
      }

      Prop("anchorMode") { view: ArVideoView, mode: AnchorMode ->
        view.setAnchorMode(mode)
      }

      Prop("muted") { view: ArVideoView, muted: Boolean ->
        view.setMuted(muted)
      }

      Prop("floatingBottomInset") { view: ArVideoView, inset: Double ->
        view.setFloatingBottomInset(inset.toFloat())
      }

      AsyncFunction("resetSession") { view: ArVideoView ->
        view.resetSession()
      }.runOnQueue(Queues.MAIN)

      OnViewDestroys { view: ArVideoView ->
        view.release()
      }
    }
  }
}
