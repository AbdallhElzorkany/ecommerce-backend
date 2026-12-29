import { ProductResponse } from '../products/product-response.interface.js';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { OrderEntity } from './entities/order.entity.js';

export interface OrderResponse extends Omit<OrderEntity, 'items'> {
  items: OrderItemResponse[];
}

export interface OrderItemResponse extends Omit<OrderItemEntity, 'product'> {
  product: ProductResponse;
}
