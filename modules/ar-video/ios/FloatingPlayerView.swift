import AVFoundation
import UIKit

final class FloatingPlayerView: UIView {
  private let playerLayer = AVPlayerLayer()
  private var presentationId = 0

  override init(frame: CGRect) {
    super.init(frame: frame)
    backgroundColor = .black
    layer.cornerRadius = 22
    layer.cornerCurve = .continuous
    layer.masksToBounds = true
    layer.borderWidth = 1
    layer.borderColor = UIColor.white.withAlphaComponent(0.35).cgColor
    playerLayer.videoGravity = .resizeAspectFill
    layer.addSublayer(playerLayer)
    isHidden = true
    alpha = 0
  }

  required init?(coder: NSCoder) {
    nil
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    playerLayer.frame = bounds
  }

  func present(_ player: AVPlayer) {
    presentationId += 1
    playerLayer.player = player
    if isHidden {
      isHidden = false
      alpha = 0
      transform = CGAffineTransform(scaleX: 0.86, y: 0.86).translatedBy(x: 0, y: 24)
    }
    UIView.animate(withDuration: 0.45, delay: 0, usingSpringWithDamping: 0.78, initialSpringVelocity: 0) {
      self.alpha = 1
      self.transform = .identity
    }
  }

  func dismiss() {
    guard !isHidden else { return }
    presentationId += 1
    let dismissedId = presentationId
    UIView.animate(withDuration: 0.22) {
      self.alpha = 0
      self.transform = CGAffineTransform(scaleX: 0.92, y: 0.92)
    } completion: { _ in
      guard dismissedId == self.presentationId else { return }
      self.isHidden = true
      self.transform = .identity
      self.playerLayer.player = nil
    }
  }
}
