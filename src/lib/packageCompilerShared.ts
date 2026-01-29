import { packages } from '../data/packages';

export function compilePackageShared(packageId: string, startDate?: string, context?: any) {
  const pkg = packages.find(p => p.id === packageId);
  if (!pkg) throw new Error(`Package ${packageId} not found`);

  const compiledId = `compile_${pkg.id}_${new Date(startDate || Date.now()).toISOString().split('T')[0]}`;

  const tasks = (pkg as any).tasks || (pkg as any).defaultTasks || [];
  const compiledTasks = tasks.map((t: any, idx: number) => {
    const scheduledStart = new Date(startDate || Date.now());
    scheduledStart.setDate(scheduledStart.getDate() + idx);
    const scheduledEnd = new Date(scheduledStart);
    scheduledEnd.setHours(scheduledEnd.getHours() + (t.durationHours || t.durationEstimateHours || 2));

    return {
      packageTaskId: t.id,
      name: t.name,
      description: (t as any).description || '',
      durationEstimateHours: t.durationHours || t.durationEstimateHours || 2,
      roleNeeded: t.roleNeeded || null,
      acceptanceCriteria: (t as any).acceptanceCriteria || [],
      scheduledStart: scheduledStart.toISOString(),
      scheduledEnd: scheduledEnd.toISOString(),
      priority: t.priority || 'medium',
      orderIndex: idx
    };
  });

  // Missing info detector (simple rule-based)
  const missingFields: Array<{ key: string; question: string; impactScore: number; options?: string[] }> = [];

  // Rule: if package requires a location (has shoot tasks) but no defaultLocationIds provided and not provided in context
  const hasShootTasks = tasks.some((t: any) => t.type === 'shoot' || t.type === 'photo');
  const hasDefaultLocations = (pkg.defaultLocationIds && pkg.defaultLocationIds.length > 0) || false;
  const locationProvided = context && (context.locationId || context.locationChoice || context.useClientLocation);

  if (hasShootTasks && !hasDefaultLocations && !locationProvided) {
    missingFields.push({
      key: 'location',
      question: 'Czy chcesz użyć lokalizacji klienta, studiować w studio, czy potrzebujesz propozycji lokalizacji?',
      impactScore: 95,
      options: ['client_location', 'studio', 'request_proposals']
    });
  }

  // Rule: if package contains critical on-set roles and context lacks confirmation about talent presence
  const criticalRoles = ['camera_operator', 'director', 'sound_engineer'];
  const requiresTalentConfirmation = tasks.some((t: any) => criticalRoles.includes(t.roleNeeded));
  const talentConfirmed = context && (context.talentConfirmed === true);
  if (requiresTalentConfirmation && !talentConfirmed) {
    missingFields.push({
      key: 'talent_confirmation',
      question: 'Czy potwierdzasz, że chcesz, żeby Hitro zaaranżowało talenty/opiekę produkcji?',
      impactScore: 60,
      options: ['yes_auto', 'yes_manual', 'no']
    });
  }

  const result: any = {
    id: compiledId,
    packageId: pkg.id,
    packageVersion: pkg.packageVersion || 'v1',
    createdAt: new Date().toISOString(),
    tasks: compiledTasks
  };

  if (missingFields.length > 0) result.missingFields = missingFields;

  return result;
}
