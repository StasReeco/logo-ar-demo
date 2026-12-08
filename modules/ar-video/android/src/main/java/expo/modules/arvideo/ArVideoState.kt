package expo.modules.arvideo

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.google.ar.core.AugmentedImage

data class AnchoredVideo(
  val id: String,
  val image: AugmentedImage,
  val player: ArVideoPlayer,
  val width: Float,
  val height: Float
)

data class FloatingVideo(
  val id: String,
  val player: ArVideoPlayer,
  val aspect: Float
)

class ArVideoState {
  val anchored = mutableStateListOf<AnchoredVideo>()
  var floating by mutableStateOf<FloatingVideo?>(null)
  var floatingBottomInset by mutableFloatStateOf(160f)
  var sessionKey by mutableIntStateOf(0)
}
