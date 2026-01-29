export const DAYPLAN_PRESETS = [
  {
    id: 'podcast-2p',
    name: 'Podcast 2P',
    sceneTypes: ['PODCAST'],
    description: '2 uczestników (Host + Guest) — static podcast setup',
    default: {
      participants: [
        { name: 'Host', role: 'HOST', isOnCamera: true },
        { name: 'Guest', role: 'GUEST', isOnCamera: true },
      ],
      coveragePreference: 'balanced',
      estimatedPeopleOnSet: 8,
      preferredCameraCount: 2,
      notes: 'Default podcast 2P preset — static setup, 2 cameras recommended',
    },
    cameras: { budget: 1, recommended: 2, premium: 3 },
    timelineTemplate: [
      { label: 'Call/Briefing', durationMin: 10 },
      { label: 'Setup A (podcast rig)', durationMin: 45 },
      { label: 'Sound check + framing', durationMin: 15 },
      { label: 'Recording block', durationMin: 75 },
      { label: 'Safety pickup / extra takes', durationMin: 15 },
      { label: 'Data backup + wrap', durationMin: 25 },
    ],
    peopleBucketDefault: 10,
    followUps: [
      { id: 'dynamic_style', condition: "style === 'dynamic' || notesIncludes('dynamic')", question: 'Czy podcast ma być w więcej niż 1 miejscu w tej samej lokacji?' },
    ],
  },

  {
    id: 'podcast-3p',
    name: 'Podcast 3P',
    sceneTypes: ['PODCAST'],
    description: '3 uczestników (Host + 2 Guests)',
    default: {
      participants: [
        { name: 'Host', role: 'HOST', isOnCamera: true },
        { name: 'Guest 1', role: 'GUEST', isOnCamera: true },
        { name: 'Guest 2', role: 'GUEST', isOnCamera: true },
      ],
      coveragePreference: 'balanced',
      estimatedPeopleOnSet: 12,
      preferredCameraCount: 3,
      notes: 'Podcast 3P — increased buffer for audio and people coordination',
    },
    cameras: { budget: 2, recommended: 3, premium: 4 },
    timelineTemplate: [
      { label: 'Call/Briefing', durationMin: 15 },
      { label: 'Setup A (podcast 3P)', durationMin: 60 },
      { label: 'Sound check + framing', durationMin: 20 },
      { label: 'Recording block', durationMin: 90 },
      { label: 'Pickups', durationMin: 20 },
      { label: 'Backup + wrap', durationMin: 30 },
    ],
    peopleBucketDefault: 12,
  },

  {
    id: 'solo-qa',
    name: 'Solo Q&A',
    sceneTypes: ['SOLO_QA'],
    description: 'Single talent, direct-to-camera Q&A',
    default: {
      participants: [
        { name: 'Talent', role: 'TALENT', isOnCamera: true },
      ],
      coveragePreference: 'balanced',
      estimatedPeopleOnSet: 6,
      preferredCameraCount: 1,
      notes: 'Solo Q&A — short recording blocks, minimal setups',
    },
    cameras: { budget: 1, recommended: 1, premium: 2 },
    timelineTemplate: [
      { label: 'Quick briefing', durationMin: 10 },
      { label: 'Setup A (1p)', durationMin: 35 },
      { label: 'Sound + framing', durationMin: 10 },
      { label: 'Recording block', durationMin: 45 },
      { label: 'Pickups', durationMin: 10 },
      { label: 'Backup + wrap', durationMin: 15 },
    ],
    peopleBucketDefault: 6,
  },

  {
    id: '2podcast+2qa',
    name: '2x Podcast + 2x Solo Q&A (same location)',
    sceneTypes: ['SOLO_QA', 'SOLO_QA', 'PODCAST', 'PODCAST'],
    description: 'Multi-segment day — priority ordering and talent windows taken into account',
    default: {
      participants: [
        { name: 'Host A', role: 'HOST', isOnCamera: true },
        { name: 'Guest A', role: 'GUEST', isOnCamera: true },
        { name: 'Talent 1', role: 'TALENT', isOnCamera: true },
        { name: 'Talent 2', role: 'TALENT', isOnCamera: true },
      ],
      coveragePreference: 'balanced',
      estimatedPeopleOnSet: 12,
      preferredCameraCount: 2,
      notes: 'Multi-segment plan; system will prefer ordering to respect availability windows',
    },
    cameras: { budget: 1, recommended: 2, premium: 3 },
    timelineTemplate: [],
    peopleBucketDefault: 12,
  },
];
