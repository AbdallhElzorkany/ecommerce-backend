import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductEntity } from './entities/product.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError, FindManyOptions, ILike } from 'typeorm';
import { ProductsQueryDto } from './dto/products-query.dto.js';
import { CategoriesService } from '../categories/categories.service.js';
import { ProductResponse } from './product-response.interface.js';
import { ProductsImagesService } from './products-images.service.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>,
    private readonly categoriesService: CategoriesService,
    @Inject(forwardRef(() => ProductsImagesService))
    private readonly productsImagesService: ProductsImagesService,
  ) {}
  /**
   * Creates a new product
   * @param createProductDto The data for the new product
   * @returns The created product
   */
  public async create(createProductDto: CreateProductDto) {
    const { categoryId, ...productData } = createProductDto;
    try {
      const category = await this.categoriesService.findOne(categoryId);
      const product = this.productsRepository.create({
        ...productData,
        category,
      });
      return await this.productsRepository.save(product);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).code === '23505' // unique_violation
      ) {
        throw new ConflictException('product with this slug already exists');
      }
      throw error;
    }
  }

  /**
   * Finds all products with optional filtering and pagination
   * @param query The query parameters for filtering and pagination
   * @returns The paginated products
   */
  public async findAll(query: ProductsQueryDto) {
    const {
      search,
      sortBy = 'name',
      sortOrder = 'ASC',
      page = 1,
      limit = 10,
      categoryId,
    } = query;
    const options: FindManyOptions<ProductEntity> = {
      order: {
        [sortBy]: sortOrder,
      },
      where: {
        ...(search
          ? {
              name: ILike(`%${search}%`),
            }
          : {}),
        ...(categoryId ? { category: { id: categoryId } } : {}),
      },
      skip: (page - 1) * limit,
      take: limit,
    };
    const products = await this.productsRepository.find(options);
    const mappedProducts = await Promise.all(
      products.map((product) => this.productMapper(product)),
    );
    const total = await this.productsRepository.count({
      where: options.where,
    });
    return {
      total,
      page,
      totalPages: Math.ceil(total / limit),
      products: mappedProducts,
    };
  }

  /**
   * Finds a product by ID
   * @param id The ID of the product to find
   * @returns The product
   * @throws NotFoundException if the product is not found
   */
  public async findOne(id: string): Promise<ProductResponse> {
    const product = await this.productsRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException('product not found');
    }
    const mappedProduct = await this.productMapper(product);

    return mappedProduct;
  }

  /**
   * Updates a product
   * @param id The ID of the product to update
   * @param updateProductDto The data for the updated product
   * @returns The updated product
   * @throws NotFoundException if the product is not found
   * @throws InternalServerErrorException if the product could not be updated
   */
  public async update(id: string, updateProductDto: UpdateProductDto) {
    const { categoryId, ...productData } = updateProductDto;
    const { images, ...product } = await this.findOne(id);
    const category = categoryId
      ? await this.categoriesService.findOne(categoryId)
      : undefined;
    if (categoryId && !category) {
      throw new BadRequestException('Category with this categoryId not found');
    }
    try {
      Object.assign(product, { ...productData, category });
      const updatedProduct = await this.productsRepository.save(product);
      const mappedProduct = await this.productMapper(updatedProduct);
      return mappedProduct;
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).code === '23505' // unique_violation
      ) {
        throw new ConflictException('Slug already exists');
      }
      throw error;
    }
  }

  /**
   * Removes a product
   * @param id The ID of the product to remove
   * @returns The result of the removal
   * @throws NotFoundException if the product is not found
   * @throws InternalServerErrorException if the product could not be removed
   */
  public async remove(id: string) {
    await this.findOne(id);
    const result = await this.productsRepository.delete({ id });
    if (result.affected === 0) {
      throw new InternalServerErrorException('product could not be removed');
    }
    return {
      message: 'Product removed successfully',
    };
  }

  public async findBySlug(slug: string) {
    const product = await this.productsRepository.findOneBy({ slug });
    if (!product) {
      throw new NotFoundException('product not found');
    }
    const mappedProduct = await this.productMapper(product);
    return mappedProduct;
  }

  public async productMapper(
    product: ProductEntity,
  ): Promise<ProductResponse> {
    return {
      ...product,
      images: await Promise.all(
        product.images.map(
          async (image) =>
            await this.productsImagesService.getSignedUrl(image.imageKey),
        ),
      ),
    };
  }
}
