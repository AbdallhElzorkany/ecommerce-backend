import { ConfigService } from '@nestjs/config';
import { StorageModuleAsyncOptions, S3Disk } from '@nestjs/storage';

export const storageOptions: StorageModuleAsyncOptions = {
  inject: [ConfigService],
  useFactory(config: ConfigService) {
    const s3Disk = new S3Disk({
      endpoint: config.getOrThrow<string>('S3_ENDPOINT'),
      region: config.getOrThrow<string>('S3_REGION'),
      bucket: config.getOrThrow<string>('S3_BUCKET'),
      credentials: {
        accessKeyId: config.getOrThrow<string>('S3_ACCESS_KEY_ID'),
        secretAccessKey: config.getOrThrow<string>('S3_SECRET_KEY'),
      },
    });
    return {
      disks: {
        productsImages: s3Disk,
      },
    };
  },
};
