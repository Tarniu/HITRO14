import { Controller, Post, Body, Logger } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('admin/orders')
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);
  constructor(private readonly ordersService: OrdersService) {}

  @Post('transactional')
  async createTransactional(@Body() body: any) {
    this.logger.log('Creating transactional order:', body.id);
    return this.ordersService.createOrderTransactional(body);
  }
}
