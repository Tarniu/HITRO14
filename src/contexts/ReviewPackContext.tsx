/**
 * REVIEW PACK CONTEXT - Global state dla Review Packs
 */

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { ReviewPack } from '../types/core';
import { mockReviewPacks } from '../data/mockReviewPacks';

type ReviewPackContextType = {
  reviewPacks: ReviewPack[];
  addReviewPack: (reviewPack: ReviewPack) => void;
  updateReviewPack: (id: string, updates: Partial<ReviewPack>) => void;
  deleteReviewPack: (id: string) => void;
  getReviewPackById: (id: string) => ReviewPack | undefined;
  getReviewPacksForOrder: (orderId: string) => ReviewPack[];
};

const ReviewPackContext = createContext<ReviewPackContextType | undefined>(undefined);

export function ReviewPackProvider({ children }: { children: ReactNode }) {
  const [reviewPacks, setReviewPacks] = useState<ReviewPack[]>([]);

  // Initialize with mock data
  useEffect(() => {
    console.log('📦 ReviewPackContext: Initializing with mock data');
    setReviewPacks(mockReviewPacks);
  }, []);

  const addReviewPack = (reviewPack: ReviewPack) => {
    console.log('➕ Adding review pack:', reviewPack.id);
    setReviewPacks(prev => [...prev, reviewPack]);
  };

  const updateReviewPack = (id: string, updates: Partial<ReviewPack>) => {
    console.log('✏️ Updating review pack:', id, updates);
    setReviewPacks(prev =>
      prev.map(rp =>
        rp.id === id
          ? { ...rp, ...updates, updatedAt: new Date().toISOString() }
          : rp
      )
    );
  };

  const deleteReviewPack = (id: string) => {
    console.log('🗑️ Deleting review pack:', id);
    setReviewPacks(prev => prev.filter(rp => rp.id !== id));
  };

  const getReviewPackById = (id: string): ReviewPack | undefined => {
    return reviewPacks.find(rp => rp.id === id);
  };

  const getReviewPacksForOrder = (orderId: string): ReviewPack[] => {
    return reviewPacks.filter(rp => rp.orderId === orderId);
  };

  return (
    <ReviewPackContext.Provider
      value={{
        reviewPacks,
        addReviewPack,
        updateReviewPack,
        deleteReviewPack,
        getReviewPackById,
        getReviewPacksForOrder,
      }}
    >
      {children}
    </ReviewPackContext.Provider>
  );
}

export function useReviewPack() {
  const context = useContext(ReviewPackContext);
  if (context === undefined) {
    throw new Error('useReviewPack must be used within a ReviewPackProvider');
  }
  return context;
}
