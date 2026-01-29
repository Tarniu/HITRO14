/**
 * HITRO v1.0.0 "Concierge" — Gear Constants
 * Moved here to avoid circular dependencies
 */

// On-site roles requiring equipment/travel setup
export const ON_SITE_ROLES = [
  'operator', // Operator/DOP
  'dop', // DOP
  'sound', // Dźwiękowiec
  'audio', // Audio
  'gaffer', // Oświetlenie
  'light', // Light
  'photographer', // Fotograf
  'drone', // Drone operator
  'actor', // Talent/Actor
  'talent', // Talent
  'producer', // Producent (sometimes on-site)
  'pm', // PM (sometimes on-site)
  'grip', // Grip
];

// Remote-only roles
export const REMOTE_ONLY_ROLES = [
  'editor', // Montaż
  'motion', // Motion/Animacja
  'colorist', // Color grading
  'script', // Scenariusz/Copy
  'voice', // Voice/Lektor
  'copywriter', // Copywriter
];

/**
 * Equipment items catalog
 */
export const EQUIPMENT_ITEMS = {
  camera: [
    { id: 'camera_body', labelPL: 'Korpus kamery', labelEN: 'Camera body', icon: '📷' },
    { id: 'lenses', labelPL: 'Obiektywy', labelEN: 'Lenses', icon: '🔍' },
    { id: 'tripod', labelPL: 'Statyw', labelEN: 'Tripod', icon: '📐' },
    { id: 'gimbal', labelPL: 'Gimbal', labelEN: 'Gimbal', icon: '🎥' },
    { id: 'monitor', labelPL: 'Monitor/Video assist', labelEN: 'Monitor/Video assist', icon: '🖥️' },
  ],
  audio: [
    { id: 'lav_mic', labelPL: 'Mikrofon krawatowy', labelEN: 'Lav mic', icon: '🎙️' },
    { id: 'shotgun_mic', labelPL: 'Mikrofon kierunkowy', labelEN: 'Shotgun mic', icon: '🎤' },
    { id: 'recorder', labelPL: 'Rejestrator audio', labelEN: 'Recorder', icon: '📻' },
    { id: 'wireless_kit', labelPL: 'Zestaw bezprzewodowy', labelEN: 'Wireless kit', icon: '📡' },
  ],
  light: [
    { id: 'key_light', labelPL: 'Światło główne', labelEN: 'Key light', icon: '💡' },
    { id: 'softbox', labelPL: 'Softbox/Dyfuzja', labelEN: 'Softbox/Diffusion', icon: '📦' },
    { id: 'stands_grip', labelPL: 'Statywy/Grip', labelEN: 'Stands/Grip', icon: '🛠️' },
    { id: 'practical_kit', labelPL: 'Zestaw praktyczny', labelEN: 'Practical kit', icon: '✨' },
  ],
};

/**
 * Gear levels
 */
export const GEAR_LEVELS = [
  { id: 'basic', labelPL: 'Basic', labelEN: 'Basic', description: 'Entry-level gear' },
  { id: 'pro', labelPL: 'Pro', labelEN: 'Pro', description: 'Professional gear' },
  { id: 'cinema', labelPL: 'Cinema', labelEN: 'Cinema', description: 'Cinema-grade gear (camera only)' },
];

/**
 * Popular camera/gear brands for rental preferences
 */
export const GEAR_BRANDS = [
  'Sony', 'Canon', 'RED', 'ARRI', 'Blackmagic', 'Panasonic', 'Nikon',
  'Sennheiser', 'Rode', 'Shure', 'Audio-Technica',
  'Aputure', 'Arri Skypanel', 'Kino Flo', 'Godox',
];

/**
 * Travel radius presets (in km)
 */
export const TRAVEL_RADIUS_PRESETS = [0, 10, 25, 50, 100, 200];

// ==========================================
// PRO INVENTORY SYSTEM TYPES & CONSTANTS
// ==========================================

export type GearCondition = 'new' | 'good' | 'worn' | 'rental_ready';

export interface GearItem {
  id: string;
  name: string;
  category: 'camera' | 'audio' | 'light' | 'grip' | 'drone' | 'other';
  brand?: string;
  model?: string;
  quantity: number;
  condition: GearCondition;
  isForRent: boolean;
  rentalPricePerDay?: number; // in PLN
  serialNumber?: string; // Private, admin only
  accessories?: string[];
  notes?: string;
}

export const QUICK_KITS = [
  {
    id: 'kit_camera_basic',
    label: 'Basic Camera Kit',
    description: 'Body + Lens + Tripod',
    items: [
      { name: 'Camera Body (e.g. Sony FX3)', category: 'camera' },
      { name: 'Standard Zoom Lens (24-70mm)', category: 'camera' },
      { name: 'Fluid Head Tripod', category: 'grip' },
    ]
  },
  {
    id: 'kit_audio_interview',
    label: 'Interview Audio Kit',
    description: 'Boom + Lav + Recorder',
    items: [
      { name: 'Shotgun Mic + Boom Pole', category: 'audio' },
      { name: 'Wireless Lav Set (2tx)', category: 'audio' },
      { name: 'Audio Recorder', category: 'audio' },
    ]
  },
  {
    id: 'kit_light_interview',
    label: '3-Point Light Kit',
    description: 'Key + Fill + Back',
    items: [
      { name: 'Key Light (COB 300W+)', category: 'light' },
      { name: 'Softbox / Dome', category: 'light' },
      { name: 'Rim/Back Light (LED Panel)', category: 'light' },
      { name: 'Light Stands (x3)', category: 'grip' },
    ]
  }
];
