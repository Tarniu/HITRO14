/**
 * CLIENT REVIEW PACKS WIDGET - Dashboard widget dla klienta
 * 
 * Pokazuje review packs wymagające akcji od klienta
 */

import { useState } from 'react';
import { User, ReviewPack } from '../../types/core';
import { AlertCircle, CheckCircle, Clock, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ReviewPackView } from '../review-pack/ReviewPackView';
import { checkReviewPackSLA, formatTimeRemaining } from '../../services/reviewPackService';

type ClientReviewPacksWidgetProps = {
  currentUser: User;
  reviewPacks: ReviewPack[];
  onUpdate?: (updatedPack: ReviewPack) => void;
};

export function ClientReviewPacksWidget({ 
  currentUser, 
  reviewPacks,
  onUpdate 
}: ClientReviewPacksWidgetProps) {
  const [selectedReviewPack, setSelectedReviewPack] = useState<ReviewPack | null>(null);

  // Filter: tylko review packs wymagające akcji od tego klienta
  const pendingReviewPacks = reviewPacks.filter(rp => {
    // Approval owner i status SENT/IN_REVIEW
    if (rp.approvalOwnerId === currentUser.id && (rp.status === 'SENT' || rp.status === 'IN_REVIEW')) {
      return true;
    }
    
    // Reviewer który jeszcze nie odpowiedział
    const reviewer = rp.reviewers.find(r => r.userId === currentUser.id && r.status === 'PENDING');
    if (reviewer) {
      return true;
    }
    
    return false;
  });

  if (pendingReviewPacks.length === 0) {
    return null; // Nie pokazuj widgetu jeśli nic nie czeka
  }

  // Sortuj: najpierw overdue, potem due soon, potem reszta
  const sortedReviewPacks = [...pendingReviewPacks].sort((a, b) => {
    const slaA = checkReviewPackSLA(a);
    const slaB = checkReviewPackSLA(b);
    
    // Overdue na górze
    if (slaA.status === 'OVERDUE' && slaB.status !== 'OVERDUE') return -1;
    if (slaA.status !== 'OVERDUE' && slaB.status === 'OVERDUE') return 1;
    
    // Potem due soon
    if (slaA.status === 'DUE_SOON' && slaB.status !== 'DUE_SOON') return -1;
    if (slaA.status !== 'DUE_SOON' && slaB.status === 'DUE_SOON') return 1;
    
    // Potem według czasu pozostałego
    return slaA.hoursRemaining - slaB.hoursRemaining;
  });

  const mostUrgent = sortedReviewPacks[0];
  const mostUrgentSLA = checkReviewPackSLA(mostUrgent);

  return (
    <>
      <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              {mostUrgentSLA.status === 'OVERDUE' ? (
                <AlertCircle className="w-6 h-6" />
              ) : mostUrgentSLA.status === 'DUE_SOON' ? (
                <Clock className="w-6 h-6" />
              ) : (
                <CheckCircle className="w-6 h-6" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {mostUrgentSLA.status === 'OVERDUE' ? '🚨 Pilne' : '📧'} Czeka na Twoją decyzję
              </h3>
              <p className="text-sm text-purple-100 mt-0.5">
                {sortedReviewPacks.length} {sortedReviewPacks.length === 1 ? 'materiał wymaga' : 'materiały wymagają'} zatwierdzenia
              </p>
            </div>
          </div>
          {sortedReviewPacks.length > 1 && (
            <Badge className="bg-white text-purple-700 font-semibold">
              {sortedReviewPacks.length}
            </Badge>
          )}
        </div>

        {/* Most Urgent Review Pack */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-4">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1">
              <h4 className="font-medium text-white mb-1">{mostUrgent.title}</h4>
              {mostUrgent.versionId && (
                <Badge variant="outline" className="bg-white/20 text-white border-white/30 text-xs">
                  {mostUrgent.versionId}
                </Badge>
              )}
            </div>
            {mostUrgentSLA.status === 'OVERDUE' ? (
              <Badge className="bg-red-500 text-white">
                🚨 OVERDUE
              </Badge>
            ) : mostUrgentSLA.status === 'DUE_SOON' ? (
              <Badge className="bg-orange-500 text-white">
                ⏰ {formatTimeRemaining(mostUrgentSLA.hoursRemaining)}
              </Badge>
            ) : (
              <Badge className="bg-green-500 text-white">
                ✓ {formatTimeRemaining(mostUrgentSLA.hoursRemaining)}
              </Badge>
            )}
          </div>

          {mostUrgent.description && (
            <p className="text-sm text-purple-100 mb-3 line-clamp-2">
              {mostUrgent.description}
            </p>
          )}

          {/* Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden mb-3">
            <div 
              className={`h-full transition-all ${
                mostUrgentSLA.status === 'OVERDUE' || mostUrgentSLA.status === 'EXPIRED' 
                  ? 'bg-red-400' 
                  : mostUrgentSLA.status === 'DUE_SOON'
                  ? 'bg-orange-400'
                  : 'bg-green-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, mostUrgentSLA.percentage))}%` }}
            />
          </div>

          <div className="flex items-center gap-2 text-sm text-purple-100 mb-4">
            <Clock className="w-4 h-4" />
            <span>
              {mostUrgentSLA.status === 'OVERDUE' ? (
                <>Przekroczono deadline o {formatTimeRemaining(mostUrgentSLA.hoursRemaining)}</>
              ) : (
                <>Pozostało {formatTimeRemaining(mostUrgentSLA.hoursRemaining)} do deadline</>
              )}
            </span>
          </div>

          <Button
            onClick={() => setSelectedReviewPack(mostUrgent)}
            className="w-full bg-white text-purple-700 hover:bg-purple-50 font-medium"
          >
            {mostUrgentSLA.status === 'OVERDUE' ? '🚨 Zatwierdź teraz' : '👁️ Przejdź do review'}
          </Button>
        </div>

        {/* Other Review Packs (if any) */}
        {sortedReviewPacks.length > 1 && (
          <div className="space-y-2">
            {sortedReviewPacks.slice(1, 3).map((rp) => {
              const sla = checkReviewPackSLA(rp);
              return (
                <button
                  key={rp.id}
                  onClick={() => setSelectedReviewPack(rp)}
                  className="w-full flex items-center justify-between p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-colors text-left"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{rp.title}</p>
                    <p className="text-xs text-purple-100">
                      {sla.status === 'OVERDUE' ? (
                        <span className="text-red-300">⚠️ Overdue</span>
                      ) : (
                        <>{formatTimeRemaining(sla.hoursRemaining)} pozostało</>
                      )}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-purple-200 flex-shrink-0" />
                </button>
              );
            })}
            
            {sortedReviewPacks.length > 3 && (
              <div className="text-center pt-2">
                <p className="text-sm text-purple-200">
                  + {sortedReviewPacks.length - 3} więcej
                </p>
              </div>
            )}
          </div>
        )}

        {/* Info Box */}
        <div className="mt-4 p-3 bg-white/10 rounded-lg">
          <p className="text-xs text-purple-100">
            💡 <strong>Czekamy na Twoją decyzję, żeby utrzymać termin.</strong> 
            {mostUrgentSLA.status === 'OVERDUE' 
              ? ' Projekt jest już opóźniony - każda godzina ma znaczenie.'
              : ' Zajmie to 2 minuty.'
            }
          </p>
        </div>
      </div>

      {/* Review Pack Modal */}
      {selectedReviewPack && (
        <ReviewPackView
          reviewPack={selectedReviewPack}
          currentUser={currentUser}
          onClose={() => setSelectedReviewPack(null)}
          onUpdate={(updated) => {
            onUpdate?.(updated);
            setSelectedReviewPack(null);
          }}
        />
      )}
    </>
  );
}
