import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { ProductsService } from './products.service.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductImageEntity } from './entities/product-image.entity.js';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ProductsImagesService {
  constructor(
    private readonly productsService: ProductsService,
    @InjectRepository(ProductImageEntity)
    private readonly productImageRepository: Repository<ProductImageEntity>,
    @InjectDisk('productsImages') private readonly productsImages: StorageDisk,
    private readonly configService: ConfigService,
  ) {}

  public async upload(id: string, key: string) {
    try {
      const product = await this.productsService.findOne(id);
      const baseUrl = this.configService.getOrThrow('APP_URL');
      const image = this.productImageRepository.create({
        product: { id: product.id },
        imageUrl: `${baseUrl}/api/v1/products/images/${key}`,
        imageKey: key,
      });
      const savedImage = await this.productImageRepository.save(image);
      return savedImage;
    } catch (error) {
      await this.productsImages.delete(key);
      throw error;
    }
  }

  public async delete(id: string) {
    const image = await this.productImageRepository.findOneBy({ id });
    if (!image) {
      throw new NotFoundException('Image not found');
    }
    await this.productsImages.delete(image.imageKey);
    await this.productImageRepository.remove(image);
    return image;
  }
}
