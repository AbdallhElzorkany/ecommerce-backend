import { Authenticate } from '@nestjs/authentication';
import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  InjectDisk,
  serveFile,
  type StorageDisk,
  type StoredUpload,
  uploadToDisk,
} from '@nestjs/storage';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  MAX_PHOTO_SIZE,
  PHOTO_CACHE_CONTROL,
  PHOTO_TYPES,
} from './photo-rules.js';
import { ProductsImagesService } from './products-images.service.js';
import { Can } from '@nestjs/authorization';
import { ProductsImagesPolicy } from './products-images.policy.js';
import { ApiBody, ApiConsumes, ApiSecurity } from '@nestjs/swagger';
import { ImageUploadDto } from './dto/image-upload.dto.js';

@Authenticate({ optional: true })
@Controller('api/v1/products')
export class ProductsImagesController {
  constructor(
    @InjectDisk('productsImages') private readonly disk: StorageDisk,
    private readonly productsImagesService: ProductsImagesService,
  ) {}

  @ApiSecurity('bearer')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Product image upload',
    type: ImageUploadDto,
  })
  @Can(ProductsImagesPolicy, 'upload')
  @Post(':productId/images')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: uploadToDisk({
        disk: 'productsImages',
        contentTypes: PHOTO_TYPES,
        cacheControl: PHOTO_CACHE_CONTROL,
      }),
      limits: { fileSize: MAX_PHOTO_SIZE, files: 1 },
    }),
  )
  upload(
    @Param('productId', ParseUUIDPipe) productId: string,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Attach the image as the "image" field');
    }
    return this.productsImagesService.upload(productId, file.key);
  }

  @ApiSecurity('bearer')
  @Can(ProductsImagesPolicy, 'delete')
  @Delete('images/:imageId')
  delete(@Param('imageId', ParseUUIDPipe) imageId: string) {
    return this.productsImagesService.delete(imageId);
  }

  @Can(ProductsImagesPolicy, 'serve')
  @Get('images/:imageKey')
  serve(
    @Param('imageKey') imageKey: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.disk, imageKey, { req, res, disposition: 'inline' });
  }
}
