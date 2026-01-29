/**
 * Notification Sound Service
 * 
 * Custom notification sounds for different notification types.
 * Uses Web Audio API for generated sounds and supports custom audio files.
 */

export type NotificationSoundType =
  | 'default'
  | 'urgent'
  | 'success'
  | 'warning'
  | 'message'
  | 'bell'
  | 'chime'
  | 'ping'
  | 'none';

interface NotificationSoundPreferences {
  enabled: boolean;
  volume: number; // 0-1
  soundType: NotificationSoundType;
  customSoundUrl?: string;
  // Per-notification-type customization
  taskOverdue?: NotificationSoundType;
  taskApproaching?: NotificationSoundType;
  taskCompleted?: NotificationSoundType;
  messageReceived?: NotificationSoundType;
}

const DEFAULT_PREFERENCES: NotificationSoundPreferences = {
  enabled: true,
  volume: 0.5,
  soundType: 'default',
  taskOverdue: 'urgent',
  taskApproaching: 'warning',
  taskCompleted: 'success',
  messageReceived: 'message',
};

// Store in localStorage per user
let userPreferences: NotificationSoundPreferences = DEFAULT_PREFERENCES;

export function loadSoundPreferences(userId: string): NotificationSoundPreferences {
  try {
    const stored = localStorage.getItem(`sound_prefs_${userId}`);
    if (stored) {
      userPreferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Failed to load sound preferences:', error);
  }
  return userPreferences;
}

export function saveSoundPreferences(
  userId: string,
  preferences: NotificationSoundPreferences
): void {
  userPreferences = preferences;
  localStorage.setItem(`sound_prefs_${userId}`, JSON.stringify(preferences));
}

// Play notification sound using Web Audio API
export function playNotificationSound(soundType: NotificationSoundType = 'default'): void {
  if (!userPreferences.enabled || soundType === 'none') {
    return;
  }

  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) {
      console.warn('Web Audio API not supported');
      return;
    }

    const audioContext = new AudioContext();

    switch (soundType) {
      case 'default':
        playDefaultSound(audioContext);
        break;
      case 'urgent':
        playUrgentSound(audioContext);
        break;
      case 'success':
        playSuccessSound(audioContext);
        break;
      case 'warning':
        playWarningSound(audioContext);
        break;
      case 'message':
        playMessageSound(audioContext);
        break;
      case 'bell':
        playBellSound(audioContext);
        break;
      case 'chime':
        playChimeSound(audioContext);
        break;
      case 'ping':
        playPingSound(audioContext);
        break;
      default:
        playDefaultSound(audioContext);
    }
  } catch (error) {
    console.error('Failed to play notification sound:', error);
  }
}

// Play custom sound from URL
export function playCustomSound(audioUrl: string): void {
  if (!userPreferences.enabled) {
    return;
  }

  try {
    const audio = new Audio(audioUrl);
    audio.volume = userPreferences.volume;
    audio.play().catch((error) => {
      console.error('Failed to play custom sound:', error);
    });
  } catch (error) {
    console.error('Failed to load custom sound:', error);
  }
}

// Default notification sound (single tone)
function playDefaultSound(audioContext: AudioContext): void {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 800;
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(userPreferences.volume * 0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

// Urgent sound (alarm-like beeping)
function playUrgentSound(audioContext: AudioContext): void {
  const times = [0, 0.15, 0.3];
  
  times.forEach((time) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 1200;
    oscillator.type = 'square';

    const startTime = audioContext.currentTime + time;
    gainNode.gain.setValueAtTime(userPreferences.volume * 0.4, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);

    oscillator.start(startTime);
    oscillator.stop(startTime + 0.1);
  });
}

// Success sound (ascending chime)
function playSuccessSound(audioContext: AudioContext): void {
  const frequencies = [523, 659, 784]; // C, E, G (major chord)
  
  frequencies.forEach((freq, index) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = freq;
    oscillator.type = 'sine';

    const startTime = audioContext.currentTime + index * 0.1;
    gainNode.gain.setValueAtTime(userPreferences.volume * 0.2, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

    oscillator.start(startTime);
    oscillator.stop(startTime + 0.3);
  });
}

// Warning sound (two-tone)
function playWarningSound(audioContext: AudioContext): void {
  const frequencies = [600, 800];
  
  frequencies.forEach((freq, index) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = freq;
    oscillator.type = 'triangle';

    const startTime = audioContext.currentTime + index * 0.15;
    gainNode.gain.setValueAtTime(userPreferences.volume * 0.25, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);

    oscillator.start(startTime);
    oscillator.stop(startTime + 0.2);
  });
}

// Message sound (soft ping)
function playMessageSound(audioContext: AudioContext): void {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 1000;
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(userPreferences.volume * 0.2, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

// Bell sound (resonant tone)
function playBellSound(audioContext: AudioContext): void {
  const frequencies = [800, 1000, 1200, 1600];
  
  frequencies.forEach((freq, index) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = freq;
    oscillator.type = 'sine';

    const volume = userPreferences.volume * (0.3 - index * 0.05);
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1.5);
  });
}

// Chime sound (pleasant melody)
function playChimeSound(audioContext: AudioContext): void {
  const notes = [
    { freq: 659, time: 0 },     // E
    { freq: 784, time: 0.12 },  // G
    { freq: 1047, time: 0.24 }, // C
  ];
  
  notes.forEach(({ freq, time }) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = freq;
    oscillator.type = 'sine';

    const startTime = audioContext.currentTime + time;
    gainNode.gain.setValueAtTime(userPreferences.volume * 0.25, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

    oscillator.start(startTime);
    oscillator.stop(startTime + 0.5);
  });
}

// Ping sound (short blip)
function playPingSound(audioContext: AudioContext): void {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 1500;
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(userPreferences.volume * 0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.15);
}

// Test all sounds (for settings UI)
export function testSound(soundType: NotificationSoundType): void {
  playNotificationSound(soundType);
}

// Get sound for specific notification type
export function getSoundForNotificationType(notificationType: string): NotificationSoundType {
  const mapping: Record<string, keyof NotificationSoundPreferences> = {
    TASK_OVERDUE: 'taskOverdue',
    TASK_APPROACHING: 'taskApproaching',
    TASK_COMPLETED: 'taskCompleted',
    MESSAGE_RECEIVED: 'messageReceived',
  };

  const prefKey = mapping[notificationType];
  if (prefKey && userPreferences[prefKey]) {
    return userPreferences[prefKey] as NotificationSoundType;
  }

  return userPreferences.soundType;
}

export default {
  loadSoundPreferences,
  saveSoundPreferences,
  playNotificationSound,
  playCustomSound,
  testSound,
  getSoundForNotificationType,
};
