import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DataSource,
  FindManyOptions,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { OrderEntity, OrderStatus } from './entities/order.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { CartService } from '../cart/cart.service.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { AddressesService } from '../addresses/addresses.service.js';
import { ProductEntity } from '../products/entities/product.entity.js';
import { CartItemEntity } from '../cart/entities/cart-item.entity.js';
import { OrdersQueryDto } from './dto/orders-query.dto.js';
import { AuthorizationService } from '@nestjs/authorization';
import { OrdersPolicy } from './orders.policy.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { ProductsService } from '../products/products.service.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly ordersRepository: Repository<OrderEntity>,
    @InjectRepository(OrderItemEntity)
    private readonly orderItemsRepository: Repository<OrderItemEntity>,
    private readonly cartService: CartService,
    private readonly addressService: AddressesService,
    private readonly dataSource: DataSource,
    private readonly authorizationService: AuthorizationService,
    private readonly productsService: ProductsService,
  ) {}
  public async checkout(user: UserEntity, checkoutDto: CheckoutDto) {
    const cart = await this.cartService.findCart(user);
    if (cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }
    const address = await this.addressService.findOne(
      checkoutDto.addressId,
      user,
    );
    await this.dataSource.transaction(async (manager) => {
      // TODO: Create order
      const order = manager.create(OrderEntity, {
        user,
        shippingAddress: address,
        totalAmount: cart.items.reduce(
          (total, item) => total + item.quantity * item.product.price,
          0,
        ),
        notes: checkoutDto.notes,
      });
      const savedOrder = await manager.save(OrderEntity, order);
      // TODO: Create order items
      const orderItems = cart.items.map((item) => {
        return manager.create(OrderItemEntity, {
          order: savedOrder,
          product: item.product,
          quantity: item.quantity,
          price: item.product.price,
        });
      });
      await manager.save(OrderItemEntity, orderItems);
      // TODO: Update product stock
      const updatedProducts = await Promise.all(
        cart.items.map((item) =>
          manager.update(
            ProductEntity,
            { id: item.product.id, stock: MoreThanOrEqual(item.quantity) },
            { stock: () => `stock - ${item.quantity}` },
          ),
        ),
      );
      updatedProducts.forEach((product) => {
        if (product.affected === 0) {
          throw new BadRequestException('Product stock is not enough');
        }
      });
      // TODO: Clear cart items
      await manager.delete(CartItemEntity, {
        cart,
      });
    });
    return {
      message: 'Order created successfully',
    };
  }

  public async findAll(query: OrdersQueryDto) {
    const {
      limit = 10,
      page = 1,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      status,
      userId,
    } = query;
    const options: FindManyOptions<OrderEntity> = {
      take: limit,
      skip: (page - 1) * limit,
      order: {
        [sortBy]: sortOrder,
      },
      where: {
        ...(status ? { status } : {}),
        ...(userId ? { user: { id: userId } } : {}),
      },
    };
    const orders = await this.ordersRepository.find(options);
    const total = await this.ordersRepository.count({
      where: options.where,
    });
    return { total, totalPages: Math.ceil(total / limit), page, orders };
  }

  public async findMyOrders(user: UserEntity) {
    const orders = await this.ordersRepository.find({
      where: { user: { id: user.id } },
      relations: { payment: true, items: true },
    });
    return orders;
  }

  public async findOne(id: string, user: UserEntity) {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: { payment: true, items: true },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    await this.authorizationService.authorize(
      OrdersPolicy,
      'view',
      user,
      order,
    );
    return order;
  }

  public async update(id: string, user: UserEntity, dto: UpdateOrderDto) {
    const order = await this.findOne(id, user);
    if (
      order.status === OrderStatus.DELIVERED ||
      order.status === OrderStatus.CANCELLED
    ) {
      throw new BadRequestException(
        'Order is already delivered or cancelled and cannot be updated',
      );
    }
    if (dto.status && dto.status === OrderStatus.CANCELLED) {
      const items = order.items;
      await Promise.all(
        items.map(async (item) => {
          this.dataSource
            .createQueryBuilder()
            .update(ProductEntity)
            .set({
              stock: () => `stock + ${item.quantity}`,
            })
            .where('id = :id', { id: item.product.id })
            .execute();
        }),
      );
    }
    Object.assign(order, dto);
    const savedOrder = await this.ordersRepository.save(order);
    return {
      message: `Order status updated to ${savedOrder.status} successfully`,
      order: savedOrder,
    };
  }
}
