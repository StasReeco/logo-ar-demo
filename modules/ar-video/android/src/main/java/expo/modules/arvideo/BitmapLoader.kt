package expo.modules.arvideo

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import java.io.File
import java.net.URL

internal object BitmapLoader {
  private const val MAX_DIMENSION = 1024
  private const val ANDROID_ASSET_PREFIX = "file:///android_asset/"

  fun load(context: Context, uri: String): Bitmap {
    val bytes = read(context, uri)
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
    var sampleSize = 1
    while (maxOf(bounds.outWidth, bounds.outHeight) / sampleSize > MAX_DIMENSION) {
      sampleSize *= 2
    }
    val options = BitmapFactory.Options().apply {
      inSampleSize = sampleSize
      inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    return BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
      ?: throw IllegalArgumentException("Unable to decode image")
  }

  private fun read(context: Context, uri: String): ByteArray {
    if (uri.startsWith(ANDROID_ASSET_PREFIX)) {
      return context.assets.open(uri.removePrefix(ANDROID_ASSET_PREFIX)).use { it.readBytes() }
    }
    val parsed = Uri.parse(uri)
    return when (parsed.scheme) {
      "http", "https" -> URL(uri).openStream().use { it.readBytes() }
      "file" -> File(requireNotNull(parsed.path)).readBytes()
      "content", "android.resource" -> requireNotNull(context.contentResolver.openInputStream(parsed)) {
        "Unable to open $uri"
      }.use { it.readBytes() }
      null -> readResource(context, uri)
      else -> throw IllegalArgumentException("Unsupported image URI: $uri")
    }
  }

  private fun readResource(context: Context, name: String): ByteArray {
    val resources = context.resources
    val id = listOf("drawable", "raw")
      .map { resources.getIdentifier(name, it, context.packageName) }
      .firstOrNull { it != 0 }
      ?: throw IllegalArgumentException("Unknown image resource: $name")
    return resources.openRawResource(id).use { it.readBytes() }
  }
}
