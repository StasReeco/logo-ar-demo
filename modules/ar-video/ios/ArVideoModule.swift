import ARKit
import ExpoModulesCore

public class ArVideoModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ArVideo")

    Function("isSupported") { () -> Bool in
      ARImageTrackingConfiguration.isSupported
    }

    View(ArVideoView.self) {
      Events("onSessionStateChange", "onTargetStatusChange", "onTrackingChange", "onPlaybackChange")

      Prop("targets") { (view: ArVideoView, targets: [ArVideoTarget]) in
        view.setTargets(targets)
      }

      Prop("anchorMode") { (view: ArVideoView, mode: AnchorMode) in
        view.anchorMode = mode
      }

      Prop("muted") { (view: ArVideoView, muted: Bool) in
        view.isMuted = muted
      }

      Prop("floatingBottomInset") { (view: ArVideoView, inset: Double) in
        view.floatingBottomInset = CGFloat(inset)
      }

      AsyncFunction("resetSession") { (view: ArVideoView) in
        view.resetSession()
      }.runOnQueue(.main)
    }
  }
}
