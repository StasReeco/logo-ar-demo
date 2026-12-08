import ExpoModulesCore

struct ArVideoTarget: Record {
  @Field var id: String = ""
  @Field var imageUri: String = ""
  @Field var videoUri: String = ""
  @Field var widthMeters: Double = 0.2
}

enum AnchorMode: String, Enumerable {
  case pinned
  case detach
}
