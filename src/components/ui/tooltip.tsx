/**
 * TOOLTIP COMPONENT
 * Simple tooltip for UI elements
 */

import * as React from 'react';
import { useState, useRef, useEffect } from 'react';

type TooltipProps = {
  children: React.ReactNode;
  delayDuration?: number;
};

type TooltipTriggerProps = {
  children: React.ReactElement;
  asChild?: boolean;
};

type TooltipContentProps = {
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
};

type TooltipContextType = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const TooltipContext = React.createContext<TooltipContextType | null>(null);

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function Tooltip({ children, delayDuration = 200 }: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <TooltipContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="relative inline-block">{children}</div>
    </TooltipContext.Provider>
  );
}

export function TooltipTrigger({ children, asChild }: TooltipTriggerProps) {
  const context = React.useContext(TooltipContext);
  if (!context) throw new Error('TooltipTrigger must be used within Tooltip');

  const { setIsOpen } = context;

  const triggerProps = {
    onMouseEnter: () => setIsOpen(true),
    onMouseLeave: () => setIsOpen(false),
    onFocus: () => setIsOpen(true),
    onBlur: () => setIsOpen(false),
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, triggerProps as any);
  }

  return <div {...triggerProps}>{children}</div>;
}

export function TooltipContent({
  children,
  side = 'top',
  className = '',
}: TooltipContentProps) {
  const context = React.useContext(TooltipContext);
  if (!context) throw new Error('TooltipContent must be used within Tooltip');

  const { isOpen } = context;

  if (!isOpen) return null;

  const sideClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      className={`
        absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg
        pointer-events-none
        ${sideClasses[side]}
        ${className}
      `}
    >
      {children}
      <div
        className={`
          absolute w-2 h-2 bg-gray-900 transform rotate-45
          ${side === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' : ''}
          ${side === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' : ''}
          ${side === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' : ''}
          ${side === 'right' ? 'left-[-4px] top-1/2 -translate-y-1/2' : ''}
        `}
      />
    </div>
  );
}
