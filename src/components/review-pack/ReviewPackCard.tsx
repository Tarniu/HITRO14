/**
 * REVIEW PACK CARD - Kompaktowa karta dla dashboardu
 * 
 * Pokazuje najważniejsze info o review pack i CTA
 */

import { ReviewPack } from '../../types/core';
import { Clock, AlertCircle, CheckCircle, FileVideo } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { checkReviewPackSLA, formatTimeRemaining } from '../../services/reviewPackService';

type ReviewPackCardProps = {
  reviewPack: ReviewPack;
  onClick: () => void;
};

export function ReviewPackCard({ reviewPack, onClick }: ReviewPackCardProps) {
  const sla = checkReviewPackSLA(reviewPack);

  const getStatusBadge = () => {
    switch (reviewPack.status) {
      case 'SENT':
      case 'IN_REVIEW':
        if (sla.status === 'OVERDUE') {
          return <Badge className="bg-red-600">🚨 OVERDUE</Badge>;
        } else if (sla.status === 'DUE_SOON') {
          return <Badge className="bg-orange-600">⏰ DUE SOON</Badge>;
        }
        return <Badge className="bg-blue-600">📧 Czeka na Ciebie</Badge>;
      case 'APPROVED':
        return <Badge className="bg-green-600">✓ Zatwierdzony</Badge>;
      case 'CHANGES_REQUESTED':
        return <Badge className="bg-orange-600">🔄 Zmiany</Badge>;
      case 'EXPIRED':
        return <Badge className="bg-red-600">❌ Wygasły</Badge>;
      default:
        return <Badge variant="outline">{reviewPack.status}</Badge>;
    }
  };

  const getActionLabel = () => {
    if (reviewPack.status === 'SENT' || reviewPack.status === 'IN_REVIEW') {
      if (sla.status === 'OVERDUE') {
        return '🚨 Pilne - Zatwierdź teraz';
      }
      return '👁️ Przejdź do review';
    }
    return 'Zobacz szczegóły';
  };

  const getTimeRemainingColor = () => {
    if (sla.status === 'OVERDUE' || sla.status === 'EXPIRED') {
      return 'text-red-600';
    } else if (sla.status === 'DUE_SOON') {
      return 'text-orange-600';
    }
    return 'text-green-600';
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border-2 border-purple-300 p-4 hover:border-purple-500 cursor-pointer transition-all shadow-sm hover:shadow-md"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileVideo className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {reviewPack.title}
            </h3>
            {reviewPack.versionId && (
              <p className="text-xs text-gray-500">Wersja: {reviewPack.versionId}</p>
            )}
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Description */}
      {reviewPack.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {reviewPack.description}
        </p>
      )}

      {/* Time Remaining */}
      {(reviewPack.status === 'SENT' || reviewPack.status === 'IN_REVIEW') && (
        <div className="flex items-center gap-2 mb-3">
          <Clock className={`w-4 h-4 ${getTimeRemainingColor()}`} />
          <span className={`text-sm font-medium ${getTimeRemainingColor()}`}>
            {sla.status === 'OVERDUE' ? (
              <>Przekroczono o {formatTimeRemaining(sla.hoursRemaining)}</>
            ) : (
              <>Pozostało {formatTimeRemaining(sla.hoursRemaining)}</>
            )}
          </span>
        </div>
      )}

      {/* Progress Bar (if active) */}
      {(reviewPack.status === 'SENT' || reviewPack.status === 'IN_REVIEW') && (
        <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden mb-3">
          <div 
            className={`h-full transition-all ${
              sla.status === 'OVERDUE' || sla.status === 'EXPIRED' 
                ? 'bg-red-600' 
                : sla.status === 'DUE_SOON'
                ? 'bg-orange-600'
                : 'bg-green-600'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, sla.percentage))}%` }}
          />
        </div>
      )}

      {/* Extension Request Info */}
      {reviewPack.extensionRequested && reviewPack.extensionStatus === 'PENDING' && (
        <div className="flex items-start gap-2 p-2 bg-yellow-50 border border-yellow-200 rounded mb-3">
          <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-700">
            Twoja prośba o więcej czasu czeka na PM
          </p>
        </div>
      )}

      {/* Reviewers Count */}
      {reviewPack.reviewers.length > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <div className="flex -space-x-2">
            {reviewPack.reviewers.slice(0, 3).map((reviewer, idx) => (
              <div 
                key={reviewer.userId}
                className="w-6 h-6 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center"
                title={reviewer.userName}
              >
                <span className="text-xs text-gray-700">
                  {reviewer.userName.charAt(0).toUpperCase()}
                </span>
              </div>
            ))}
          </div>
          <span className="text-xs text-gray-500">
            +{reviewPack.reviewers.length} {reviewPack.reviewers.length === 1 ? 'reviewer' : 'reviewers'}
          </span>
        </div>
      )}

      {/* CTA Button */}
      <Button
        onClick={onClick}
        className={`w-full ${
          sla.status === 'OVERDUE' || sla.status === 'DUE_SOON'
            ? 'bg-red-600 hover:bg-red-700'
            : 'bg-purple-600 hover:bg-purple-700'
        }`}
        size="sm"
      >
        {getActionLabel()}
      </Button>

      {/* Created info */}
      <p className="text-xs text-gray-500 mt-2 text-center">
        Wysłane {new Date(reviewPack.createdAt).toLocaleDateString('pl-PL')} przez {reviewPack.createdByName}
      </p>
    </div>
  );
}
