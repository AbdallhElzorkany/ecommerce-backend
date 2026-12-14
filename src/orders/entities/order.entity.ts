import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity.js';
import { OrderItemEntity } from './order-item.entity.js';
import { AddressEntity } from '../../addresses/entities/address.entity.js';
import { PaymentEntity } from '../../payments/entities/payment.entity.js';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}



@Entity('orders')
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @OneToOne(() => PaymentEntity, (payment) => payment.order)
  payment: Relation<PaymentEntity>;

  @Column({ type: 'double precision' })
  totalAmount: number;

  @Column({ type: 'text', default: '' })
  notes: string;

  @ManyToOne(() => AddressEntity)
  shippingAddress: Relation<AddressEntity>;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: Relation<UserEntity>;

  @OneToMany(() => OrderItemEntity, (item) => item.order)
  items: Relation<OrderItemEntity>[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
