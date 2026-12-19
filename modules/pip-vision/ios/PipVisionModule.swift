import ExpoModulesCore
import Vision
import UIKit

public class PipVisionModule: Module {
  private enum Failure: Error { case image, model }

  public func definition() -> ModuleDefinition {
    Name("PipVision")
    AsyncFunction("read") { (url: URL) throws -> String in
      let request = VNRecognizeTextRequest()
      request.recognitionLevel = .accurate
      request.recognitionLanguages = ["en-US"]
      request.usesLanguageCorrection = false
      try VNImageRequestHandler(url: url).perform([request])
      return (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
        .joined(separator: "\n")
    }
    AsyncFunction("embed") { (url: URL) throws -> [Double] in
      guard let image = UIImage(contentsOfFile: url.path)?.cgImage,
            let path = Bundle.main.path(forResource: "vision", ofType: "onnx")
        else { throw Failure.image }
      let n = 224 * 224
      var pixels = [UInt8](repeating: 0, count: n * 4)
      try pixels.withUnsafeMutableBytes { storage in
        guard let ctx = CGContext(data: storage.baseAddress, width: 224, height: 224,
          bitsPerComponent: 8, bytesPerRow: 896, space: CGColorSpaceCreateDeviceRGB(),
          bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { throw Failure.image }
        ctx.draw(image, in: CGRect(x: 0, y: 0, width: 224, height: 224))
      }
      let mean: [Float] = [0.48145466, 0.4578275, 0.40821073]
      let std: [Float] = [0.26862954, 0.26130258, 0.27577711]
      var rgb = [Float](repeating: 0, count: n * 3)
      for c in 0..<3 {
        for i in 0..<n {
          rgb[c*n+i] = (Float(pixels[4*i+c]) / 255 - mean[c]) / std[c]
        }
      }
      let input = rgb.withUnsafeBytes { Data($0) }
      guard let values = PipEncoder.embed(path, input: input) else { throw Failure.model }
      return values.map { $0.doubleValue }
    }
  }
}
