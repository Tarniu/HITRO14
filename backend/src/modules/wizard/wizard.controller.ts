import { Controller, Post, Body, Logger } from '@nestjs/common';
import { WizardService } from './wizard.service';
import { compilePackageServer } from '../orders/package-compiler';
import { v4 as uuidv4 } from 'uuid';

@Controller('admin/wizard')
export class WizardController {
  private readonly logger = new Logger(WizardController.name);
  constructor(private readonly wizardService: WizardService) {}

  @Post('compile')
  async compilePackage(@Body() body: any) {
    // body: { packageId, startDate, idempotencyKey?, createdBy? }
    const packageId = body.packageId;
    const startDate = body.startDate || new Date().toISOString();
    const idempotencyKey = body.idempotencyKey;
    const createdBy = body.createdBy || 'system';

    this.logger.log(`Compiling package ${packageId} for startDate ${startDate}`);

    try {
      const compiled = compilePackageServer(packageId, startDate, body.context);
      const snapshotId = `snap_${uuidv4()}`;

      const persisted = await this.wizardService.persistCompiledSnapshot({
        id: snapshotId,
        packageId,
        packageCompileId: compiled.id,
        compiledSnapshot: compiled,
        idempotencyKey,
        createdBy,
      });

      return {
        snapshotId: persisted.id,
        packageCompileId: persisted.package_compile_id,
        compiledSnapshot: persisted.compiled_snapshot,
      };
    } catch (e) {
      this.logger.error('Compile failed', e);
      throw e;
    }
  }
}
