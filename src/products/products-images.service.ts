import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { ProductsService } from './products.service.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductImageEntity } from './entities/product-image.entity.js';
import { Repository } from 'typeorm';
import { Inject, forwardRef } from '@nestjs/common';
import { ProductEntity } from './entities/product.entity.js';

@Injectable()
export class ProductsImagesService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>,

    @InjectRepository(ProductImageEntity)
    private readonly productImageRepository: Repository<ProductImageEntity>,
    @InjectDisk('productsImages') private readonly productsImages: StorageDisk,
  ) {}

  /**
   * Uploads an image for the given product.
   * @param id The ID of the product to upload the image for.
   * @param key The key of the image to upload.
   * @returns A promise that resolves to the uploaded image.
   * @throws {NotFoundException} If the product is not found.
   */
  public async upload(id: string, key: string) {
    try {
      await this.productsRepository.findOneByOrFail({ id });
      const image = this.productImageRepository.create({
        product: { id },
        imageKey: key,
      });
      const savedImage = await this.productImageRepository.save(image);
      return savedImage;
    } catch (error) {
      await this.productsImages.delete(key);
      throw error;
    }
  }

  /**
   * Deletes the image with the given ID.
   * @param id The ID of the image to delete.
   * @returns A promise that resolves to the deleted image.
   * @throws {NotFoundException} If the image is not found.
   */
  public async delete(id: string) {
    const image = await this.productImageRepository.findOneBy({ id });
    if (!image) {
      throw new NotFoundException('Image not found');
    }
    await this.productsImages.delete(image.imageKey);
    await this.productImageRepository.remove(image);
    return image;
  }

  /**
   * Generates a signed URL for the given image key with a 1-week expiration.
   * @param key The image key to generate a signed URL for.
   * @returns A promise that resolves to the signed URL.
   */
  public async getSignedUrl(key: string) {
    return await this.productsImages.signedUrl(key, {
      expiresIn: '1w',
    });
  }
}
