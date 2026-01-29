/**
 * HITRO v1.0.0 "Concierge" — Portfolio Helpers
 * Auto-fetch, validation, and thumbnail extraction utilities
 */

export interface PortfolioLink {
  id: string;
  type: 'website' | 'vimeo' | 'youtube' | 'behance' | 'instagram' | 'drive' | 'other';
  url: string;
  title: string;
  
  // NEW: Enhanced fields
  thumbnail?: string;
  role?: string; // Role in project (from step 4)
  categories?: string[]; // Ads, Explainer, Shorts, etc.
  isPinned?: boolean; // Pin as best work
  status?: 'verified' | 'broken' | 'needs_review';
  caseStudy?: {
    problem?: string;
    solution?: string;
    result?: string;
  };
}

export const SUPPORTED_PLATFORMS = [
  { id: 'youtube', name: 'YouTube', pattern: /(?:youtube\.com|youtu\.be)/, iconColor: '#FF0000' },
  { id: 'vimeo', name: 'Vimeo', pattern: /vimeo\.com/, iconColor: '#1AB7EA' },
  { id: 'drive', name: 'Google Drive', pattern: /drive\.google\.com/, iconColor: '#4285F4' },
  { id: 'behance', name: 'Behance', pattern: /behance\.net/, iconColor: '#1769FF' },
  { id: 'instagram', name: 'Instagram', pattern: /instagram\.com/, iconColor: '#E4405F' },
  { id: 'website', name: 'Website', pattern: /.*/, iconColor: '#6B7280' },
];

export const CATEGORIES = [
  { id: 'ads', labelPL: 'Reklamy', labelEN: 'Ads', emoji: '📺' },
  { id: 'explainer', labelPL: 'Explainer', labelEN: 'Explainer', emoji: '💡' },
  { id: 'shorts', labelPL: 'Shorts', labelEN: 'Shorts', emoji: '📱' },
  { id: 'docu', labelPL: 'Dokumentalny', labelEN: 'Documentary', emoji: '🎬' },
  { id: 'social', labelPL: 'Social Media', labelEN: 'Social Media', emoji: '📲' },
  { id: 'brand', labelPL: 'Brand', labelEN: 'Brand', emoji: '✨' },
  { id: 'music', labelPL: 'Teledysk', labelEN: 'Music Video', emoji: '🎵' },
  { id: 'corporate', labelPL: 'Korporacyjny', labelEN: 'Corporate', emoji: '🏢' },
  { id: 'event', labelPL: 'Event', labelEN: 'Event', emoji: '🎉' },
  { id: 'other', labelPL: 'Inne', labelEN: 'Other', emoji: '🎥' },
];

/**
 * Detect platform type from URL
 */
export function detectPlatform(url: string): string {
  for (const platform of SUPPORTED_PLATFORMS) {
    if (platform.pattern.test(url)) {
      return platform.id;
    }
  }
  return 'other';
}

/**
 * Validate URL format
 */
export function isValidURL(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Extract video ID from YouTube URL
 */
function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]+)/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]+)/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  
  return null;
}

/**
 * Extract video ID from Vimeo URL
 */
function getVimeoVideoId(url: string): string | null {
  const pattern = /vimeo\.com\/(?:video\/)?(\d+)/;
  const match = url.match(pattern);
  return match ? match[1] : null;
}

/**
 * Get thumbnail URL based on platform
 */
export function getThumbnailUrl(url: string, type: string): string {
  // YouTube
  if (type === 'youtube') {
    const videoId = getYouTubeVideoId(url);
    if (videoId) {
      return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
  }
  
  // Vimeo (note: requires API call for real thumbnail, using placeholder)
  if (type === 'vimeo') {
    const videoId = getVimeoVideoId(url);
    if (videoId) {
      // In production, you'd call Vimeo API. For now, placeholder:
      return `https://placehold.co/640x360/1AB7EA/ffffff?text=Vimeo+Video`;
    }
  }
  
  // Drive (placeholder)
  if (type === 'drive') {
    return `https://placehold.co/640x360/4285F4/ffffff?text=Google+Drive`;
  }
  
  // Behance (placeholder)
  if (type === 'behance') {
    return `https://placehold.co/640x360/1769FF/ffffff?text=Behance+Project`;
  }
  
  // Instagram (placeholder)
  if (type === 'instagram') {
    return `https://placehold.co/640x360/E4405F/ffffff?text=Instagram+Post`;
  }
  
  // Default placeholder
  return `https://placehold.co/640x360/6B7280/ffffff?text=Portfolio+Link`;
}

/**
 * Auto-fetch metadata from URL (simulated)
 * In production, this would call a backend service
 */
export async function fetchLinkMetadata(url: string): Promise<{
  title: string;
  thumbnail: string;
  status: 'verified' | 'broken' | 'needs_review';
}> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Validate URL
  if (!isValidURL(url)) {
    return {
      title: '',
      thumbnail: '',
      status: 'broken',
    };
  }
  
  const type = detectPlatform(url);
  
  // Simulate successful fetch for known platforms
  if (['youtube', 'vimeo', 'drive', 'behance', 'instagram'].includes(type)) {
    return {
      title: getDefaultTitle(url, type),
      thumbnail: getThumbnailUrl(url, type),
      status: 'verified',
    };
  }
  
  // Unknown platform - needs manual review
  return {
    title: '',
    thumbnail: getThumbnailUrl(url, 'other'),
    status: 'needs_review',
  };
}

/**
 * Get default title based on platform
 */
function getDefaultTitle(url: string, type: string): string {
  const titles: Record<string, string> = {
    youtube: 'YouTube Video',
    vimeo: 'Vimeo Video',
    drive: 'Google Drive File',
    behance: 'Behance Project',
    instagram: 'Instagram Post',
  };
  
  return titles[type] || 'Portfolio Link';
}

/**
 * Validate portfolio links (min/max)
 */
export function validatePortfolioLinks(links: PortfolioLink[]): {
  isValid: boolean;
  canProceed: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Max 6 links (hard limit)
  if (links.length > 6) {
    errors.push('Maximum 6 portfolio links allowed');
  }
  
  // Soft gate: recommend at least 1 link
  if (links.length === 0) {
    warnings.push('Add at least 1 link to increase your chances');
  }
  
  // Check for broken links
  const brokenLinks = links.filter(l => l.status === 'broken');
  if (brokenLinks.length > 0) {
    warnings.push(`${brokenLinks.length} broken link(s) - fix to improve matching`);
  }
  
  // Check pinned count
  const pinnedCount = links.filter(l => l.isPinned).length;
  if (pinnedCount > 3) {
    errors.push('Maximum 3 best works can be pinned');
  }
  
  return {
    isValid: errors.length === 0,
    canProceed: true, // Soft gate - always allow proceeding
    errors,
    warnings,
  };
}

/**
 * Check if Priority Matching is unlocked
 * Requires: 3+ links + at least 1 pinned
 */
export function isPriorityMatchingUnlocked(links: PortfolioLink[]): boolean {
  const validLinks = links.filter(l => l.status !== 'broken');
  const pinnedCount = links.filter(l => l.isPinned).length;
  
  return validLinks.length >= 3 && pinnedCount >= 1;
}

/**
 * Get XP reward based on portfolio completion
 */
export function getPortfolioXPReward(links: PortfolioLink[]): number {
  const validLinks = links.filter(l => l.status !== 'broken');
  const pinnedCount = links.filter(l => l.isPinned).length;
  
  // +20 XP for 3+ links + 1+ pinned
  if (validLinks.length >= 3 && pinnedCount >= 1) {
    return 20;
  }
  
  // +10 XP for 1+ link
  if (validLinks.length >= 1) {
    return 10;
  }
  
  return 0;
}
