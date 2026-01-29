import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';

@Controller('admin/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('events')
  async addEvent(@Body() body: { tenantId?: string; orderId?: string; taskId?: string; eventType: string; payload?: any }) {
    return this.tasksService.addTaskEvent(body);
  }

  @Get('integrity-report')
  async integrityReport() {
    return this.tasksService.runIntegrityReport();
  }
}
