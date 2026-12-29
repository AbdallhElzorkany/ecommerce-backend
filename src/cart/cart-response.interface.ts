import { ProductResponse } from '../products/product-response.interface.js';

export interface CartResponse {
  id: string;
  items: CartItemResponse[];
}

export interface CartItemResponse {
  id: string;
  product: ProductResponse;
  quantity: number;
}
