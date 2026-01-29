import { DayPlanPresetsService } from './dayplan.presets.service';

describe('DayPlanPresetsService', () => {
  it('lists presets from supabase', async () => {
    const mockSupabase: any = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: [{ id: 'p1', key: 'podcast-2p', name: 'Podcast 2P' }], error: null }),
    };

    const svc = new DayPlanPresetsService(mockSupabase as any);
    const list = await svc.listPresets();
    expect(list).toEqual([{ id: 'p1', key: 'podcast-2p', name: 'Podcast 2P' }]);
    expect(mockSupabase.from).toHaveBeenCalledWith('dayplan_presets');
  });
});
