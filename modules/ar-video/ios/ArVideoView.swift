import ARKit
import AVFoundation
import ExpoModulesCore
import SceneKit

final class ArVideoView: ExpoView, ARSCNViewDelegate, ARSessionDelegate {
  let onSessionStateChange = EventDispatcher()
  let onTargetStatusChange = EventDispatcher()
  let onTrackingChange = EventDispatcher()
  let onPlaybackChange = EventDispatcher()

  var anchorMode: AnchorMode = .pinned {
    didSet {
      if oldValue != anchorMode {
        refreshPlayback()
      }
    }
  }

  var isMuted = false {
    didSet {
      players.values.forEach { $0.player.isMuted = isMuted }
    }
  }

  var floatingBottomInset: CGFloat = 160 {
    didSet {
      setNeedsLayout()
    }
  }

  private struct PlayerEntry {
    let player: AVPlayer
    let uri: String
    let observers: [NSObjectProtocol]
    let observations: [NSKeyValueObservation]
  }

  private let sceneView = ARSCNView()
  private let floatingView = FloatingPlayerView()
  private var targets: [String: ArVideoTarget] = [:]
  private var targetOrder: [String] = []
  private var targetSignature = ""
  private var referenceImages = Set<ARReferenceImage>()
  private var players: [String: PlayerEntry] = [:]
  private var videoPlanes: [String: SCNNode] = [:]
  private var trackingStates: [String: Bool] = [:]
  private var playbackModes: [String: String] = [:]
  private var activeId: String?
  private var floatingId: String?
  private var loadTask: Task<Void, Never>?
  private var sessionState = ""

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    backgroundColor = .black
    sceneView.delegate = self
    sceneView.session.delegate = self
    sceneView.automaticallyUpdatesLighting = false
    sceneView.autoenablesDefaultLighting = false
    addSubview(sceneView)
    addSubview(floatingView)
  }

  deinit {
    loadTask?.cancel()
    sceneView.session.pause()
    players.values.forEach { entry in
      entry.player.pause()
      entry.observers.forEach { NotificationCenter.default.removeObserver($0) }
      entry.observations.forEach { $0.invalidate() }
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    sceneView.frame = bounds
    layoutFloatingView()
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window == nil {
      pauseSession()
    } else {
      runSession()
    }
  }

  func setTargets(_ newTargets: [ArVideoTarget]) {
    let signature = newTargets
      .map { "\($0.id)|\($0.imageUri)|\($0.videoUri)|\($0.widthMeters)" }
      .joined(separator: ",")
    guard signature != targetSignature else { return }
    targetSignature = signature
    targetOrder = newTargets.map(\.id)
    targets = Dictionary(newTargets.map { ($0.id, $0) }, uniquingKeysWith: { _, last in last })
    syncPlayers()
    loadReferenceImages(newTargets)
  }

  func resetSession() {
    runSession()
  }

  private func loadReferenceImages(_ list: [ArVideoTarget]) {
    loadTask?.cancel()
    list.forEach { emitTargetStatus($0.id, status: "loading") }
    loadTask = Task { [weak self] in
      var images = Set<ARReferenceImage>()
      for target in list {
        if Task.isCancelled { return }
        do {
          let image = try await ReferenceImageLoader.load(target)
          images.insert(image)
          self?.emitTargetStatus(target.id, status: "ready")
        } catch ReferenceImageError.lowQuality(let reason) {
          self?.emitTargetStatus(target.id, status: "lowQuality", message: reason)
        } catch {
          self?.emitTargetStatus(target.id, status: "failed", message: error.localizedDescription)
        }
      }
      guard !Task.isCancelled, let self else { return }
      self.referenceImages = images
      self.runSession()
    }
  }

  private func runSession() {
    guard window != nil else { return }
    guard ARImageTrackingConfiguration.isSupported else {
      emitSessionState("unsupported", reason: "ARKit image tracking is not supported on this device")
      return
    }
    clearTracking()
    let configuration = ARImageTrackingConfiguration()
    configuration.trackingImages = referenceImages
    configuration.maximumNumberOfTrackedImages = 1
    configuration.isAutoFocusEnabled = true
    emitSessionState("initializing")
    sceneView.session.run(configuration, options: [.resetTracking, .removeExistingAnchors])
  }

  private func pauseSession() {
    sceneView.session.pause()
    clearTracking()
  }

  private func clearTracking() {
    videoPlanes.values.forEach { $0.removeFromParentNode() }
    videoPlanes.removeAll()
    trackingStates.removeAll()
    activeId = nil
    refreshPlayback()
  }

  private func syncPlayers() {
    for (id, entry) in players where targets[id]?.videoUri != entry.uri {
      removePlayer(id)
    }
    for id in targetOrder where players[id] == nil {
      guard let target = targets[id], let url = URL(string: target.videoUri) else { continue }
      players[id] = makePlayer(id: id, url: url)
    }
  }

  private func makePlayer(id: String, url: URL) -> PlayerEntry {
    let item = AVPlayerItem(url: url)
    let player = AVPlayer(playerItem: item)
    player.isMuted = isMuted
    player.actionAtItemEnd = .none
    let endObserver = NotificationCenter.default.addObserver(
      forName: .AVPlayerItemDidPlayToEndTime,
      object: item,
      queue: .main
    ) { [weak player] _ in
      player?.seek(to: .zero)
      player?.play()
    }
    let sizeObservation = item.observe(\.presentationSize, options: [.new]) { [weak self] _, _ in
      DispatchQueue.main.async {
        self?.updateVideoGeometry(id)
      }
    }
    let statusObservation = item.observe(\.status, options: [.new]) { [weak self] observed, _ in
      guard observed.status == .failed else { return }
      let message = observed.error?.localizedDescription ?? "Video failed to load"
      DispatchQueue.main.async {
        self?.emitTargetStatus(id, status: "failed", message: message)
      }
    }
    return PlayerEntry(
      player: player,
      uri: url.absoluteString,
      observers: [endObserver],
      observations: [sizeObservation, statusObservation]
    )
  }

  private func removePlayer(_ id: String) {
    guard let entry = players.removeValue(forKey: id) else { return }
    entry.player.pause()
    entry.observers.forEach { NotificationCenter.default.removeObserver($0) }
    entry.observations.forEach { $0.invalidate() }
    videoPlanes.removeValue(forKey: id)?.removeFromParentNode()
    playbackModes.removeValue(forKey: id)
    if floatingId == id {
      hideFloating()
    }
  }

  private func refreshPlayback() {
    for (id, entry) in players {
      let plane = videoPlanes[id]
      if trackingStates[id] == true, let plane {
        if floatingId == id {
          hideFloating()
        }
        reveal(plane)
        entry.player.play()
        setPlaybackMode(id, "anchored")
      } else if anchorMode == .detach, id == activeId, trackingStates[id] == false {
        plane?.isHidden = true
        showFloating(id)
        entry.player.play()
        setPlaybackMode(id, "floating")
      } else {
        plane?.isHidden = true
        if floatingId == id {
          hideFloating()
        }
        entry.player.pause()
        setPlaybackMode(id, "paused")
      }
    }
  }

  private func reveal(_ plane: SCNNode) {
    guard plane.isHidden else { return }
    plane.opacity = 0
    plane.isHidden = false
    plane.runAction(.fadeIn(duration: 0.25))
  }

  private func attachVideo(to node: SCNNode, anchor: ARImageAnchor) {
    guard let id = anchor.referenceImage.name, let entry = players[id] else { return }
    videoPlanes[id]?.removeFromParentNode()
    let width = anchor.referenceImage.physicalSize.width
    let plane = SCNPlane(width: width, height: width * videoAspect(entry.player))
    plane.cornerRadius = width * 0.03
    let material = SCNMaterial()
    material.diffuse.contents = entry.player
    material.lightingModel = .constant
    material.isDoubleSided = true
    plane.materials = [material]
    let planeNode = SCNNode(geometry: plane)
    planeNode.eulerAngles.x = -.pi / 2
    planeNode.isHidden = true
    node.addChildNode(planeNode)
    videoPlanes[id] = planeNode
    refreshPlayback()
  }

  private func videoAspect(_ player: AVPlayer) -> CGFloat {
    guard let size = player.currentItem?.presentationSize, size.width > 0, size.height > 0 else {
      return 9.0 / 16.0
    }
    return size.height / size.width
  }

  private func updateVideoGeometry(_ id: String) {
    if let entry = players[id], let plane = videoPlanes[id]?.geometry as? SCNPlane {
      plane.height = plane.width * videoAspect(entry.player)
    }
    layoutFloatingView()
  }

  private func updateTracking(_ id: String, isTracked: Bool) {
    guard trackingStates[id] != isTracked else { return }
    trackingStates[id] = isTracked
    if isTracked {
      activeId = id
    }
    onTrackingChange(["id": id, "isTracked": isTracked])
    refreshPlayback()
  }

  private func showFloating(_ id: String) {
    guard let entry = players[id] else { return }
    floatingId = id
    layoutFloatingView()
    floatingView.present(entry.player)
  }

  private func hideFloating() {
    floatingId = nil
    floatingView.dismiss()
  }

  private func layoutFloatingView() {
    let width = min(bounds.width - 48, 360)
    let aspect = floatingId.flatMap { players[$0] }.map { videoAspect($0.player) } ?? 9.0 / 16.0
    let height = width * aspect
    floatingView.frame = CGRect(
      x: (bounds.width - width) / 2,
      y: bounds.height - floatingBottomInset - height,
      width: width,
      height: height
    )
  }

  private func setPlaybackMode(_ id: String, _ mode: String) {
    guard playbackModes[id, default: "paused"] != mode else { return }
    playbackModes[id] = mode
    onPlaybackChange(["id": id, "mode": mode])
  }

  private func emitTargetStatus(_ id: String, status: String, message: String? = nil) {
    var payload: [String: Any] = ["id": id, "status": status]
    if let message {
      payload["message"] = message
    }
    onTargetStatusChange(payload)
  }

  private func emitSessionState(_ state: String, reason: String? = nil) {
    let key = "\(state)|\(reason ?? "")"
    guard key != sessionState else { return }
    sessionState = key
    var payload: [String: Any] = ["state": state]
    if let reason {
      payload["reason"] = reason
    }
    onSessionStateChange(payload)
  }

  private func describe(_ reason: ARCamera.TrackingState.Reason) -> String {
    switch reason {
    case .initializing:
      return "initializing"
    case .excessiveMotion:
      return "excessiveMotion"
    case .insufficientFeatures:
      return "insufficientFeatures"
    case .relocalizing:
      return "relocalizing"
    @unknown default:
      return "unknown"
    }
  }

  nonisolated func renderer(_ renderer: SCNSceneRenderer, didAdd node: SCNNode, for anchor: ARAnchor) {
    guard let imageAnchor = anchor as? ARImageAnchor else { return }
    DispatchQueue.main.async { [weak self] in
      self?.attachVideo(to: node, anchor: imageAnchor)
    }
  }

  nonisolated func session(_ session: ARSession, didUpdate frame: ARFrame) {
    guard case .normal = frame.camera.trackingState else { return }
    DispatchQueue.main.async { [weak self] in
      guard let self, self.sessionState.hasPrefix("initializing") else { return }
      self.emitSessionState("running")
    }
  }

  nonisolated func session(_ session: ARSession, didAdd anchors: [ARAnchor]) {
    handleAnchors(anchors)
  }

  nonisolated func session(_ session: ARSession, didUpdate anchors: [ARAnchor]) {
    handleAnchors(anchors)
  }

  nonisolated private func handleAnchors(_ anchors: [ARAnchor]) {
    let updates = anchors.compactMap { anchor -> (String, Bool)? in
      guard let imageAnchor = anchor as? ARImageAnchor, let id = imageAnchor.referenceImage.name else {
        return nil
      }
      return (id, imageAnchor.isTracked)
    }
    guard !updates.isEmpty else { return }
    DispatchQueue.main.async { [weak self] in
      updates.forEach { self?.updateTracking($0.0, isTracked: $0.1) }
    }
  }

  nonisolated func session(_ session: ARSession, cameraDidChangeTrackingState camera: ARCamera) {
    let trackingState = camera.trackingState
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      switch trackingState {
      case .normal:
        self.emitSessionState("running")
      case .notAvailable:
        self.emitSessionState("initializing")
      case .limited(let reason):
        self.emitSessionState("limited", reason: self.describe(reason))
      }
    }
  }

  nonisolated func session(_ session: ARSession, didFailWithError error: Error) {
    let code = (error as? ARError)?.code
    let reason = code == .cameraUnauthorized ? "cameraUnauthorized" : error.localizedDescription
    DispatchQueue.main.async { [weak self] in
      self?.emitSessionState("failed", reason: reason)
    }
  }

  nonisolated func sessionWasInterrupted(_ session: ARSession) {
    DispatchQueue.main.async { [weak self] in
      self?.emitSessionState("interrupted")
    }
  }

  nonisolated func sessionInterruptionEnded(_ session: ARSession) {
    DispatchQueue.main.async { [weak self] in
      self?.runSession()
    }
  }
}
