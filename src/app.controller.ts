import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  hello() {
    return {
      message: 'Ecommerce Backend API is running',
    };
  }
}
