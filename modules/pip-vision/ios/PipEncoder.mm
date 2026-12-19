#import "PipEncoder.h"
#include <onnxruntime/onnxruntime_cxx_api.h>

@implementation PipEncoder
+ (NSArray<NSNumber *> *)embed:(NSString *)model input:(NSData *)input {
  if (input.length != 3 * 224 * 224 * sizeof(float)) return nil;
  try {
    static Ort::Env env(ORT_LOGGING_LEVEL_WARNING, "Pip");
    static Ort::Session session(env, model.fileSystemRepresentation,
                                Ort::SessionOptions().SetIntraOpNumThreads(2));
    auto memory = Ort::MemoryInfo::CreateCpu(OrtArenaAllocator, OrtMemTypeDefault);
    int64_t shape[] = {1, 3, 224, 224};
    auto tensor = Ort::Value::CreateTensor<float>(memory, (float *)input.bytes,
                       input.length / sizeof(float), shape, 4);
    const char *names[] = {"pixel_values"};
    const char *outputs[] = {"image_embeds"};
    auto result = session.Run(Ort::RunOptions{nullptr}, names, &tensor, 1, outputs, 1);
    auto vec = result.front().GetTensorData<float>();
    auto count = result.front().GetTensorTypeAndShapeInfo().GetElementCount();
    NSMutableArray *values = [NSMutableArray arrayWithCapacity:count];
    for (size_t i = 0; i < count; i++) [values addObject:@(vec[i])];
    return values;
  } catch (const std::exception &) {
    return nil;
  }
}
@end
