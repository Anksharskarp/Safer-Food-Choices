package app.pip.vision

import ai.onnxruntime.*
import android.graphics.BitmapFactory
import android.net.Uri
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.nio.FloatBuffer

class PipVisionModule : Module() {
  private val env by lazy { OrtEnvironment.getEnvironment() }
  private val session by lazy {
    val bytes = checkNotNull(appContext.reactContext).assets.open("vision.onnx").use { it.readBytes() }
    OrtSession.SessionOptions().use {
      it.setIntraOpNumThreads(2)
      env.createSession(bytes, it)
    }
  }

  override fun definition() = ModuleDefinition {
    Name("PipVision")
    AsyncFunction("read") { path: String ->
      val image = InputImage.fromFilePath(checkNotNull(appContext.reactContext), Uri.parse(path))
      val reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
      try {
        Tasks.await(reader.process(image)).text
      } finally {
        reader.close()
      }
    }
    AsyncFunction("embed") { path: String ->
      val bitmap = checkNotNull(BitmapFactory.decodeFile(Uri.parse(path).path))
      require(bitmap.width == 224 && bitmap.height == 224)
      val n = 224 * 224
      val pixels = IntArray(n)
      bitmap.getPixels(pixels, 0, 224, 0, 0, 224, 224)
      bitmap.recycle()
      val mean = floatArrayOf(.48145466f, .4578275f, .40821073f)
      val std = floatArrayOf(.26862954f, .26130258f, .27577711f)
      val rgb = FloatArray(n * 3)
      for (c in 0..2) for (i in pixels.indices) {
        val channel = (pixels[i] shr (16 - 8 * c)) and 255
        rgb[c*n+i] = (channel / 255f - mean[c]) / std[c]
      }
      OnnxTensor.createTensor(env, FloatBuffer.wrap(rgb), longArrayOf(1,3,224,224)).use { input ->
        session.run(mapOf("pixel_values" to input)).use { output ->
          (output[0] as OnnxTensor).floatBuffer.let { buffer ->
            List(buffer.remaining()) { buffer.get().toDouble() }
          }
        }
      }
    }
  }
}
