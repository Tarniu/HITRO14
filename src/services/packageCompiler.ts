import { compilePackageShared } from '../lib/packageCompilerShared';

export type CompiledTask = {
  id: string; // local compiled id
  packageTaskId: string; // source template id
  name: string;
  description?: string;
  roleNeeded?: string;
  durationEstimateHours: number;
  scheduledStart: string;
  scheduledEnd: string;
  type?: string;
  priority?: string;
  acceptanceCriteria?: string[];
  expectedDeliverables?: string[];
  orderIndex: number;
};

export type CompiledPlan = {
  id: string;
  packageId: string;
  packageVersion: string;
  startDate: string;
  tasks: CompiledTask[];
};

// Wrapper that delegates to shared compiler (keeps old signature)
export function compilePackage(pkg: any, startDate: string, options?: { version?: string }): CompiledPlan {
  return compilePackageShared(pkg.id, startDate) as any;
}