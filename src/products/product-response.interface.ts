import { ProductEntity } from "./entities/product.entity.js";

export interface ProductResponse extends Omit<ProductEntity, 'images'> {
  images: string[];
}
