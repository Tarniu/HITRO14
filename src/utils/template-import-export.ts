/**
 * Template Import/Export Utilities
 * 
 * JSON-based import/export system dla policy templates:
 * - Export template to JSON
 * - Import template from JSON
 * - Validation & compatibility checks
 * - Batch import/export
 */

import { SurchargePolicy } from '../types/surcharge-policy';
import { WorkPolicyTemplate } from '../types/talent';

export type TemplateExportFormat = {
  version: string; // Export format version (e.g., "1.0.0")
  exportedAt: string;
  exportedBy: string;
  templates: ExportedTemplate[];
};

export type ExportedTemplate = {
  id: string;
  name: string;
  type: WorkPolicyTemplate;
  policy: SurchargePolicy;
  metadata: {
    createdAt: string;
    createdBy: string;
    lastModified?: string;
    usageCount?: number;
    version?: string;
  };
};

export type ImportResult = {
  success: boolean;
  templatesImported: number;
  templatesSkipped: number;
  errors: ImportError[];
  warnings: string[];
  imported: ExportedTemplate[];
};

export type ImportError = {
  templateName: string;
  error: string;
  details?: string;
};

export type ImportValidationResult = {
  isValid: boolean;
  formatVersion: string;
  templatesCount: number;
  errors: string[];
  warnings: string[];
  duplicates: string[];
  compatibility: 'FULL' | 'PARTIAL' | 'INCOMPATIBLE';
};

/**
 * Export single template to JSON
 */
export function exportTemplate(
  template: ExportedTemplate,
  exportedBy: string = 'SYSTEM'
): string {
  const exportData: TemplateExportFormat = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    exportedBy,
    templates: [template],
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Export multiple templates to JSON
 */
export function exportTemplates(
  templates: ExportedTemplate[],
  exportedBy: string = 'SYSTEM'
): string {
  const exportData: TemplateExportFormat = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    exportedBy,
    templates,
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Download template as JSON file
 */
export function downloadTemplateJSON(
  template: ExportedTemplate,
  exportedBy: string = 'SYSTEM'
) {
  const json = exportTemplate(template, exportedBy);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `template-${template.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Download multiple templates as JSON file
 */
export function downloadTemplatesJSON(
  templates: ExportedTemplate[],
  exportedBy: string = 'SYSTEM',
  filename: string = 'templates-backup'
) {
  const json = exportTemplates(templates, exportedBy);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Validate import JSON
 */
export function validateImportJSON(json: string): ImportValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const duplicates: string[] = [];

  try {
    const data = JSON.parse(json) as TemplateExportFormat;

    // Check format version
    if (!data.version) {
      errors.push('Missing format version');
    } else if (data.version !== '1.0.0') {
      warnings.push(`Format version ${data.version} may not be fully compatible with current version (1.0.0)`);
    }

    // Check templates array
    if (!data.templates || !Array.isArray(data.templates)) {
      errors.push('Missing or invalid templates array');
      return {
        isValid: false,
        formatVersion: data.version || 'unknown',
        templatesCount: 0,
        errors,
        warnings,
        duplicates,
        compatibility: 'INCOMPATIBLE',
      };
    }

    // Validate each template
    const templateNames = new Set<string>();
    data.templates.forEach((template, index) => {
      // Check required fields
      if (!template.id) {
        errors.push(`Template ${index + 1}: Missing ID`);
      }
      if (!template.name) {
        errors.push(`Template ${index + 1}: Missing name`);
      } else {
        if (templateNames.has(template.name)) {
          duplicates.push(template.name);
        }
        templateNames.add(template.name);
      }
      if (!template.policy) {
        errors.push(`Template ${index + 1}: Missing policy`);
      } else {
        // Validate policy structure
        if (!template.policy.nightRate || template.policy.nightRate.value === undefined) {
          errors.push(`Template ${index + 1}: Invalid nightRate`);
        }
        if (!template.policy.weekendRate || template.policy.weekendRate.value === undefined) {
          errors.push(`Template ${index + 1}: Invalid weekendRate`);
        }
        if (!template.policy.holidayRate || template.policy.holidayRate.value === undefined) {
          errors.push(`Template ${index + 1}: Invalid holidayRate`);
        }
        if (!template.policy.travelRate || template.policy.travelRate.value === undefined) {
          errors.push(`Template ${index + 1}: Invalid travelRate`);
        }
      }

      // Warnings
      if (!template.metadata) {
        warnings.push(`Template ${index + 1}: Missing metadata`);
      }
    });

    // Determine compatibility
    let compatibility: 'FULL' | 'PARTIAL' | 'INCOMPATIBLE' = 'FULL';
    if (errors.length > 0) {
      compatibility = 'INCOMPATIBLE';
    } else if (warnings.length > 0 || duplicates.length > 0) {
      compatibility = 'PARTIAL';
    }

    return {
      isValid: errors.length === 0,
      formatVersion: data.version,
      templatesCount: data.templates.length,
      errors,
      warnings,
      duplicates,
      compatibility,
    };
  } catch (e) {
    return {
      isValid: false,
      formatVersion: 'unknown',
      templatesCount: 0,
      errors: ['Invalid JSON format: ' + (e instanceof Error ? e.message : 'Unknown error')],
      warnings,
      duplicates,
      compatibility: 'INCOMPATIBLE',
    };
  }
}

/**
 * Import templates from JSON
 */
export async function importTemplates(
  json: string,
  existingTemplates: ExportedTemplate[],
  options: {
    skipDuplicates?: boolean;
    overwriteExisting?: boolean;
  } = {}
): Promise<ImportResult> {
  const errors: ImportError[] = [];
  const warnings: string[] = [];
  const imported: ExportedTemplate[] = [];
  let templatesSkipped = 0;

  // Validate first
  const validation = validateImportJSON(json);
  if (!validation.isValid) {
    return {
      success: false,
      templatesImported: 0,
      templatesSkipped: 0,
      errors: validation.errors.map(e => ({ templateName: 'Unknown', error: e })),
      warnings: validation.warnings,
      imported: [],
    };
  }

  const data = JSON.parse(json) as TemplateExportFormat;
  const existingNames = new Set(existingTemplates.map(t => t.name));
  const existingIds = new Set(existingTemplates.map(t => t.id));

  for (const template of data.templates) {
    try {
      // Check for duplicates
      const isDuplicateName = existingNames.has(template.name);
      const isDuplicateId = existingIds.has(template.id);

      if (isDuplicateName || isDuplicateId) {
        if (options.skipDuplicates) {
          warnings.push(`Skipped duplicate template: ${template.name}`);
          templatesSkipped++;
          continue;
        } else if (options.overwriteExisting) {
          warnings.push(`Overwriting existing template: ${template.name}`);
        } else {
          // Generate new ID to avoid conflict
          template.id = `template-import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          template.name = `${template.name} (Imported)`;
          warnings.push(`Renamed duplicate template to: ${template.name}`);
        }
      }

      imported.push(template);
    } catch (e) {
      errors.push({
        templateName: template.name || 'Unknown',
        error: 'Failed to import template',
        details: e instanceof Error ? e.message : 'Unknown error',
      });
    }
  }

  return {
    success: errors.length === 0,
    templatesImported: imported.length,
    templatesSkipped,
    errors,
    warnings,
    imported,
  };
}

/**
 * Read file as text (for file upload)
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('File reading error'));
    reader.readAsText(file);
  });
}
