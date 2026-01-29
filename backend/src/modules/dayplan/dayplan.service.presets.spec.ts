import { DayPlanService } from './dayplan.service';

describe('DayPlanService with presets', () => {
  it('suppresses smart questions for small preset', async () => {
    const mockPresetSvc: any = {
      getPresetByKey: jest.fn().mockResolvedValue({
        key: 'podcast-2p',
        default_values: {
          coveragePreference: 'balanced',
          estimatedPeopleOnSet: 8,
          preferredCameraCount: 2,
        },
      }),
    };

    const svc = new DayPlanService(mockPresetSvc);

    const dto: any = {
      projectId: 'proj-1',
      date: new Date().toISOString().split('T')[0],
      sceneTypes: ['PODCAST'],
      intentDescription: 'Test',
      participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }, { name: 'Guest', role: 'GUEST', isOnCamera: true }],
      presetApplied: true,
      presetKey: 'podcast-2p',
    };

    const res = await svc.generateOptions(dto);
    expect(res.smartQuestions).toBeUndefined();
  });

  it('returns smart questions when preset implies big job', async () => {
    const mockPresetSvc: any = {
      getPresetByKey: jest.fn().mockResolvedValue({
        key: 'big-day',
        default_values: {
          coveragePreference: 'premium',
          estimatedPeopleOnSet: 40,
          preferredCameraCount: 4,
        },
      }),
    };

    const svc = new DayPlanService(mockPresetSvc);

    const dto: any = {
      projectId: 'proj-1',
      date: new Date().toISOString().split('T')[0],
      sceneTypes: ['PODCAST', 'PODCAST', 'SOLO_QA', 'SOLO_QA'],
      intentDescription: 'Big day',
      participants: new Array(4).fill(0).map((_, i) => ({ name: `P${i}`, role: 'GUEST', isOnCamera: true })),
      presetApplied: true,
      presetKey: 'big-day',
    };

    const res = await svc.generateOptions(dto);
    expect(res.smartQuestions && res.smartQuestions.length).toBeGreaterThan(0);
  });

  it('applies smart answers and regenerates options', async () => {
    const mockPresetSvc: any = {
      getPresetByKey: jest.fn().mockResolvedValue(null),
    };

    const svc = new DayPlanService(mockPresetSvc);

    const dto: any = {
      projectId: 'proj-1',
      date: new Date().toISOString().split('T')[0],
      sceneTypes: ['PODCAST'],
      intentDescription: 'Test answers',
      participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }, { name: 'Guest', role: 'GUEST', isOnCamera: true }],
    };

    const first = await svc.generateOptions(dto);
    expect(first.comparisonMatrix.variants[0].cameraCount).toBeGreaterThanOrEqual(1);

    const answered = await svc.answerSmartQuestions(first.sessionId, { coverage_preference: 'premium' });
    // premium coverage should increase camera count in generated matrix
    expect(answered.comparisonMatrix.variants[0].cameraCount).toBeGreaterThanOrEqual(first.comparisonMatrix.variants[0].cameraCount);
  });

  it('prefills camera_count when preset provides preferredCameraCount', async () => {
    const mockPresetSvc: any = {
      getPresetByKey: jest.fn().mockResolvedValue({
        key: 'pc-test',
        default_values: { preferredCameraCount: 3 }
      }),
    };

    const svc = new DayPlanService(mockPresetSvc);

    const dto: any = {
      projectId: 'proj-1',
      date: new Date().toISOString().split('T')[0],
      sceneTypes: ['PODCAST'],
      intentDescription: 'PC test',
      participants: [{ name: 'Host', role: 'HOST', isOnCamera: true }, { name: 'Guest', role: 'GUEST', isOnCamera: true }],
      presetApplied: true,
      presetKey: 'pc-test',
    };

    const res = await svc.generateOptions(dto);
    expect(res.prefilledAnswers).toBeDefined();
    expect(res.prefilledAnswers && res.prefilledAnswers['camera_count']).toBe('3');
  });
});
