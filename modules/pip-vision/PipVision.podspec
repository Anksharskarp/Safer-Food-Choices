Pod::Spec.new do |s|
  s.name = 'PipVision'
  s.version = '1.0.0'
  s.summary = 'Local food embeddings and printed label OCR'
  s.author = 'Pip'
  s.homepage = 'https://github.com/openai/CLIP'
  s.license = 'BSD-3-Clause'
  s.platforms = { :ios => '16.4' }
  s.source = { :git => '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.vendored_frameworks = "onnxruntime.xcframework"
  s.libraries = "c++"
  s.frameworks = "CoreML", "Vision"
  s.source_files = 'ios/*.{swift,h,mm}'
  s.resources = 'model/vision.onnx'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
