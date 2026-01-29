import { Controller, Get, Post, Body, Put, Param, Delete, HttpCode, HttpStatus, BadRequestException, ConflictException, UseGuards } from '@nestjs/common';
import { DayPlanPresetsService } from './dayplan.presets.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@Controller('dayplan/presets')
export class DayPlanPresetsController {
  constructor(private presets: DayPlanPresetsService) {}

  @Get()
  async list() {
    return this.presets.listPresets();
  }

  @Get(':key')
  async get(@Param('key') key: string) {
    return this.presets.getPresetByKey(key);
  }

  @Post()
  @UseGuards(AdminGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: any) {
    if (!body || !body.key || !body.name) throw new BadRequestException('Missing required fields: key, name');
    if (!/^[a-z0-9_-]+$/.test(body.key)) throw new BadRequestException('Invalid key format (lowercase letters, numbers, - or _ only)');

    try {
      return await this.presets.createPreset(body);
    } catch (e: any) {
      // Log error for debugging in dev
      console.error('DayPlanPresetsController.create error:', e && e.message ? e.message : e);
      if (e && e.message && e.message.includes('duplicate')) {
        throw new ConflictException('Preset key already exists');
      }
      throw e;
    }
  }

  @Put(':id')
  @UseGuards(AdminGuard)
  async update(@Param('id') id: string, @Body() body: any) {
    if (!body || !body.name) throw new BadRequestException('Missing required field: name');
    try {
      return await this.presets.updatePreset(id, body);
    } catch (e: any) {
      if (e && e.message && e.message.includes('duplicate')) {
        throw new ConflictException('Preset key already exists');
      }
      throw e;
    }
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  async delete(@Param('id') id: string) {
    return this.presets.deletePreset(id);
  }
}
