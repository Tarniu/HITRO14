// Mobile-First UI Helper Components
// These components ensure consistent mobile-responsive patterns across the app

import React from 'react';

/**
 * ResponsiveContainer - Standard page container with mobile-first padding
 * Use this as the main wrapper for page content
 */
export function ResponsiveContainer({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode; 
  className?: string;
}) {
  return (
    <div className={`w-full px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * ResponsiveCard - Card component that adapts to mobile
 * Mobile: less padding, smaller text
 * Desktop: more spacious
 */
export function ResponsiveCard({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode; 
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

/**
 * ResponsiveTableWrapper - Wraps tables with horizontal scroll on mobile
 * Ensures tables don't break layout on small screens
 */
export function ResponsiveTableWrapper({ 
  children,
  className = ''
}: { 
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <div className="inline-block min-w-full align-middle">
        {children}
      </div>
    </div>
  );
}

/**
 * ResponsiveStack - Vertical stack that becomes horizontal on larger screens
 * Mobile: vertical (default)
 * Tablet+: horizontal
 */
export function ResponsiveStack({ 
  children,
  spacing = '4',
  breakpoint = 'md',
  className = ''
}: { 
  children: React.ReactNode;
  spacing?: string;
  breakpoint?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <div className={`flex flex-col ${breakpoint}:flex-row gap-${spacing} ${className}`}>
      {children}
    </div>
  );
}

/**
 * MobileHidden - Hide content on mobile, show on desktop
 * Useful for secondary info that doesn't fit on small screens
 */
export function MobileHidden({ 
  children,
  breakpoint = 'md'
}: { 
  children: React.ReactNode;
  breakpoint?: 'sm' | 'md' | 'lg';
}) {
  return (
    <div className={`hidden ${breakpoint}:block`}>
      {children}
    </div>
  );
}

/**
 * DesktopHidden - Show only on mobile, hide on desktop
 * Useful for mobile-specific UI patterns
 */
export function DesktopHidden({ 
  children,
  breakpoint = 'md'
}: { 
  children: React.ReactNode;
  breakpoint?: 'sm' | 'md' | 'lg';
}) {
  return (
    <div className={`block ${breakpoint}:hidden`}>
      {children}
    </div>
  );
}

/**
 * TouchTarget - Ensures minimum 44x44px touch target
 * Wraps any interactive element to make it easier to tap
 */
export function TouchTarget({ 
  children,
  className = ''
}: { 
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] ${className}`}>
      {children}
    </div>
  );
}

/**
 * ResponsiveGrid - Grid that adapts column count based on screen size
 * Mobile: 1 column
 * Tablet: 2 columns
 * Desktop: 3-4 columns
 */
export function ResponsiveGrid({ 
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = '4',
  className = ''
}: { 
  children: React.ReactNode;
  cols?: { mobile?: number; tablet?: number; desktop?: number };
  gap?: string;
  className?: string;
}) {
  const gridCols = `grid-cols-${cols.mobile || 1} md:grid-cols-${cols.tablet || 2} lg:grid-cols-${cols.desktop || 3}`;
  return (
    <div className={`grid ${gridCols} gap-${gap} ${className}`}>
      {children}
    </div>
  );
}
