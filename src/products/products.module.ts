import { Module } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { ProductsController } from './products.controller.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from './entities/product.entity.js';
import { ProductImageEntity } from './entities/product-image.entity.js';
import { ProductsImagesController } from './products-images.controller.js';
import { ProductsImagesService } from './products-images.service.js';

@Module({
  imports: [
    CategoriesModule,
    TypeOrmModule.forFeature([ProductEntity, ProductImageEntity]),
  ],
  controllers: [ProductsController, ProductsImagesController],
  providers: [ProductsService, ProductsImagesService],
  exports: [ProductsService, ProductsImagesService],
})
export class ProductsModule {}
