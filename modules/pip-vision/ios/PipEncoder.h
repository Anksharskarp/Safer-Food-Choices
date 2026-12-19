#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN
@interface PipEncoder : NSObject
+ (nullable NSArray<NSNumber *> *)embed:(NSString *)model input:(NSData *)input;
@end
NS_ASSUME_NONNULL_END
