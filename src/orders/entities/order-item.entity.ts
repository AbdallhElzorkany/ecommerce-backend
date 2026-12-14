import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Unique,
  type Relation,
  Check,
} from 'typeorm';
import { OrderEntity } from './order.entity.js';
import { ProductEntity } from '../../products/entities/product.entity.js';

@Unique(['order', 'product'])
@Entity('order_items')
export class OrderItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => OrderEntity, (order) => order.items, { onDelete: 'CASCADE' })
  order: Relation<OrderEntity>;

  @ManyToOne(() => ProductEntity, { eager: true, onDelete: 'CASCADE' })
  product: Relation<ProductEntity>;

  @Column({ type: 'double precision' })
  price: number;

  @Check('quantity > 0')
  @Column({ type: 'integer' })
  quantity: number;
}
