export const packages = [
  {
    id: 'pkg-photo-basic',
    name: 'Photo Basic',
    packageVersion: 'v1',
    tasks: [
      { id: 'photo-1', name: 'Pre-production brief', durationHours: 2, roleNeeded: 'producer', acceptanceCriteria: ['brief_uploaded'] },
      { id: 'photo-2', name: 'Photoshoot', durationHours: 6, roleNeeded: 'photographer', acceptanceCriteria: ['photos_uploaded'] },
      { id: 'photo-3', name: 'Post-production', durationHours: 3, roleNeeded: 'editor', acceptanceCriteria: ['gallery_delivered'] }
    ]
  },
  {
    id: 'pkg-video-basic',
    name: 'Video Basic',
    packageVersion: 'v1',
    tasks: [
      { id: 'video-1', name: 'Prep call', durationHours: 1, roleNeeded: 'producer' },
      { id: 'video-2', name: 'Shoot', durationHours: 8, roleNeeded: 'camera' },
      { id: 'video-3', name: 'Edit', durationHours: 4, roleNeeded: 'editor' }
    ]
  }
];