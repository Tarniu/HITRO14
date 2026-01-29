import { compilePackageShared } from '../../lib/packageCompilerShared';
import { compilePackage } from '../packageCompiler';
import { packages } from '../../data/packages';

describe('shared compiler parity', () => {
  it('frontend wrapper and shared compiler produce same packageId and tasks count', () => {
    const pkg = packages[0];
    const start = '2026-02-01T00:00:00.000Z';
    const shared = compilePackageShared(pkg.id, start);
    const front = compilePackage(pkg, start as any);
    expect(shared.packageId).toBe(front.packageId);
    expect(shared.tasks.length).toBe(front.tasks.length);
  });
});