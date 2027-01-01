import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DataSource,
  FindManyOptions,
  In,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { OrderEntity, OrderStatus } from './entities/order.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { AddressesService } from '../addresses/addresses.service.js';
import { ProductEntity } from '../products/entities/product.entity.js';
import { CartItemEntity } from '../cart/entities/cart-item.entity.js';
import { OrdersQueryDto } from './dto/orders-query.dto.js';
import { AuthorizationService } from '@nestjs/authorization';
import { OrdersPolicy } from './orders.policy.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { CartEntity } from '../cart/entities/cart.entity.js';
import { PaymentsService } from '../payments/payments.service.js';
import {
  PaymentMethod,
  PaymentStatus,
} from '../payments/entities/payment.entity.js';
import { ProductsService } from '../products/products.service.js';
import { OrderResponse } from './order-response.interface.js';

@Injectable()
export class OrdersService {
  private readonly allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.PENDING]: [OrderStatus.CONFIRMED],
    [OrderStatus.CONFIRMED]: [OrderStatus.SHIPPED],
    [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELLED]: [],
  };

  constructor(
    @InjectRepository(OrderEntity)
    private readonly ordersRepository: Repository<OrderEntity>,
    private readonly addressService: AddressesService,
    private readonly dataSource: DataSource,
    private readonly authorizationService: AuthorizationService,
    private readonly paymentsService: PaymentsService,
    private readonly productsService: ProductsService,
  ) {}
  public async checkout(user: UserEntity, checkoutDto: CheckoutDto) {
    const address = await this.addressService.findOne(
      checkoutDto.addressId,
      user,
    );
    const order = await this.dataSource.transaction(async (manager) => {
      const cart = await manager.findOne(CartEntity, {
        where: { user: { id: user.id } },
        relations: {
          items: {
            product: true,
          },
        },
      });
      if (!cart || cart.items.length === 0) {
        throw new BadRequestException('Cart is empty');
      }
      // Create order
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
      // Create order items
      const orderItems = cart.items.map((item) => {
        return manager.create(OrderItemEntity, {
          order: savedOrder,
          product: item.product,
          quantity: item.quantity,
          price: item.product.price,
        });
      });
      const savedOrderItems = await manager.save(OrderItemEntity, orderItems);
      // Update product stock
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
      // Clear cart items
      await manager.delete(CartItemEntity, {
        cart: { id: cart.id },
      });
      savedOrder.items = savedOrderItems;

      return savedOrder;
    });
    const payment = await this.paymentsService.createPayment(
      order,
      checkoutDto.paymentMethod,
      'orders',
    );
    if (checkoutDto.paymentMethod === PaymentMethod.CASH) {
      return {
        message: `Order created successfully`,
      };
    }

    return {
      message: `Order created successfully`,
      paymentUrl: payment,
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
      relations: {
        payment: true,
        shippingAddress: true,
        user: true,
        items: {
          product: {
            images: true,
          },
        },
      },
    };
    const orders = await this.ordersRepository.find(options);
    const mappedOrders = await Promise.all(
      orders.map(async (order) => await this.orderMapper(order)),
    );
    const total = await this.ordersRepository.count({
      where: options.where,
    });
    return {
      total,
      totalPages: Math.ceil(total / limit),
      page,
      orders: mappedOrders,
    };
  }

  public async findMyOrders(user: UserEntity) {
    const orders = await this.ordersRepository.find({
      where: { user: { id: user.id } },
      relations: {
        payment: true,
        shippingAddress: true,
        items: { product: { images: true } },
      },
    });

    const mappedOrders = await Promise.all(
      orders.map(async (order) => await this.orderMapper(order)),
    );
    return mappedOrders;
  }

  public async findOne(id: string, user: UserEntity): Promise<OrderResponse> {
    const order = await this.findOrder(id);
    await this.authorizationService.authorize(
      OrdersPolicy,
      'view',
      user,
      order,
    );

    return order;
  }

  public async update(
    id: string,
    dto: UpdateOrderDto,
  ): Promise<{ message: string; order: OrderResponse }> {
    const { items, ...order } = await this.findOrder(id);
    if (
      order.status === OrderStatus.DELIVERED ||
      order.status === OrderStatus.CANCELLED
    ) {
      throw new BadRequestException(
        `Order is ${order.status === OrderStatus.DELIVERED ? 'delivered' : 'cancelled'} and cannot be updated`,
      );
    }
    if (dto.status && dto.status === OrderStatus.CANCELLED) {
      throw new BadRequestException(
        'Order cannot be cancelled through this endpoint. Use cancel endpoint instead',
      );
    }
    if (dto.status && dto.status !== order.status) {
      const allowed = this.allowedTransitions[order.status];
      if (!allowed.includes(dto.status)) {
        throw new BadRequestException(
          `Order cannot transition from ${order.status} to ${dto.status}`,
        );
      }
    }
    Object.assign(order, dto);
    const savedOrder = await this.ordersRepository.save(order);
    return {
      message: 'Order has been updated successfully',
      order: { ...savedOrder, items },
    };
  }

  public async cancel(id: string): Promise<{
    message: string;
    order: OrderResponse;
  }> {
    const order = await this.findOrder(id);
    if (
      order.status === OrderStatus.CANCELLED ||
      order.status === OrderStatus.DELIVERED
    ) {
      throw new BadRequestException(
        `Order is already ${order.status === OrderStatus.CANCELLED ? 'cancelled' : 'delivered'} and cannot be cancelled`,
      );
    }
    if (
      order.payment?.status === PaymentStatus.PAID &&
      order.payment?.paymentMethod === PaymentMethod.ONLINE
    ) {
      throw new BadRequestException('Order is already paid and cannot be cancelled');
    }
    await this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        OrderEntity,
        {
          id: order.id,
          status: Not(In([OrderStatus.CANCELLED, OrderStatus.DELIVERED])),
        },
        { status: OrderStatus.CANCELLED },
      );
      if (result.affected !== 1)
        throw new BadRequestException('Order could not be cancelled');
      await Promise.all(
        order.items.map((item) => {
          return manager.update(
            ProductEntity,
            { id: item.product.id },
            { stock: () => `stock + ${item.quantity}` },
          );
        }),
      );
    });
    const updatedOrder = await this.findOrder(id);
    return {
      message: 'Order cancelled successfully',
      order: updatedOrder,
    };
  }

  public async findOrder(id: string): Promise<OrderResponse> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: {
        payment: true,
        items: { product: { images: true } },
        shippingAddress: true,
      },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    const mappedOrder = await this.orderMapper(order);
    return mappedOrder;
  }

  public async orderMapper(order: OrderEntity): Promise<OrderResponse> {
    return {
      ...order,
      items: await Promise.all(
        order.items.map(async (item) => ({
          ...item,
          product: await this.productsService.productMapper(item.product),
        })),
      ),
    };
  }
}
