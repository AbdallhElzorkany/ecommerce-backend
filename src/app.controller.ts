import { Public } from '@nestjs/authentication';
import { Controller, Get} from '@nestjs/common';

@Controller()
export class AppController {
  @Public()
  @Get()
  welcome() {
    return {
      message: 'Ecommerce Backend API is running',
    };
  }
}
