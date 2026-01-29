import { compilePackageShared } from '../../../../src/lib/packageCompilerShared';

export function compilePackageServer(packageId: string, startDate?: string, context?: any) {
  return compilePackageShared(packageId, startDate, context);
}