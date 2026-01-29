import { compilePackageShared } from '../../lib/packageCompilerShared';

describe('compilePackageShared missingFields', () => {
  it('returns missing location when shoot tasks present and no defaultLocationIds', () => {
    const pkgId = 'saas-product-demo-2min'; // has shoot tasks but defaultLocationIds empty
    const start = '2026-02-01T00:00:00.000Z';
    const res = compilePackageShared(pkgId, start, {} as any) as any;
    expect(res.missingFields).toBeDefined();
    const keys = res.missingFields.map((f: any) => f.key);
    expect(keys).toContain('location');
  });

  it('omits location missingField when context provides location (but may keep others)', () => {
    const pkgId = 'saas-product-demo-2min';
    const start = '2026-02-01T00:00:00.000Z';
    const res = compilePackageShared(pkgId, start, { locationId: 'l1' } as any) as any;
    expect(res.missingFields).toBeDefined();
    const keys = res.missingFields.map((f: any) => f.key);
    expect(keys).not.toContain('location');
  });
});
