import { ConfigService } from '@nestjs/config';
import { StorageModuleAsyncOptions, LocalDisk } from '@nestjs/storage';

export const storageOptions: StorageModuleAsyncOptions = {
  inject: [ConfigService],
  useFactory(config: ConfigService) {
    return {
      disks: {
        productsImages: new LocalDisk({
          root: 'storage/product-images',
        }),
      },
    };
  },
};
