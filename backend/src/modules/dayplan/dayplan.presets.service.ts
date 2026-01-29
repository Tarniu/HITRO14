import { Inject, Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';

@Injectable()
export class DayPlanPresetsService {
  private readonly logger = new Logger(DayPlanPresetsService.name);

  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async listPresets() {
    this.logger.debug('listPresets: supabase client present? ' + !!this.supabase);
    const { data, error } = await this.supabase.from('dayplan_presets').select('*').order('created_at', { ascending: true });
    this.logger.debug('listPresets: query returned', { dataPreview: Array.isArray(data) ? data.slice(0,5) : data, hasError: !!error });
    if (error) {
      this.logger.error('Failed to load dayplan_presets', error);
      this.handleSupabaseError(error);
    }
    if (!data || (Array.isArray(data) && data.length === 0)) {
      this.logger.warn('listPresets: no presets in DB');
    }
    return data;
  }

  async getPresetByKey(key: string) {
    const { data, error } = await this.supabase.from('dayplan_presets').select('*').eq('key', key).maybeSingle();
    if (error) {
      this.logger.error('Failed to load preset', { key, error });
      this.handleSupabaseError(error);
    }
    return data;
  }

  async createPreset(preset: any) {
    const { data, error } = await this.supabase.from('dayplan_presets').insert(preset).select().single();
    if (error) {
      this.logger.error('Failed to create preset', error);
      this.handleSupabaseError(error);
    }
    return data;
  }

  async updatePreset(id: string, patch: any) {
    const { data, error } = await this.supabase.from('dayplan_presets').update(patch).eq('id', id).select().single();
    if (error) {
      this.logger.error('Failed to update preset', error);
      this.handleSupabaseError(error);
    }
    return data;
  }

  async deletePreset(id: string) {
    const { error } = await this.supabase.from('dayplan_presets').delete().eq('id', id);
    if (error) {
      this.logger.error('Failed to delete preset', error);
      this.handleSupabaseError(error);
    }
    return { success: true };
  }

  private handleSupabaseError(error: any): never {
    // Surface a clearer message for missing table/schema errors
    const message = (error && (error.message || error.error || JSON.stringify(error))) as string;
    if (message && message.includes("Could not find the table 'public.dayplan_presets'")) {
      throw new InternalServerErrorException("Database table 'dayplan_presets' not found. Run the migration: 'supabase db push --file supabase/migrations/20260127000001_dayplan_presets.sql'");
    }
    // Default: rethrow the original error for other handlers
    throw new InternalServerErrorException('Supabase error: ' + message);
  }
}
