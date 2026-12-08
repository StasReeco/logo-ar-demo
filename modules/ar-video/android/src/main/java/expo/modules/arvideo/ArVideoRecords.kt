package expo.modules.arvideo

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable

class ArVideoTarget : Record {
  @Field
  val id: String = ""

  @Field
  val imageUri: String = ""

  @Field
  val videoUri: String = ""

  @Field
  val widthMeters: Double = 0.2
}

enum class AnchorMode(val value: String) : Enumerable {
  PINNED("pinned"),
  DETACH("detach")
}
