import React from 'react';
import { AlertTriangle, Calendar, RefreshCw, Phone, DollarSign } from 'lucide-react';
import { NoShowRecovery } from '../../types/growth-engine';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface NoShowRecoveryCardProps {
  recovery: NoShowRecovery;
  onSelectOption: (optionType: string) => void;
}

export function NoShowRecoveryCard({
  recovery,
  onSelectOption
}: NoShowRecoveryCardProps) {
  const isClientNoShow = recovery.noShowType === 'CLIENT';
  const isTalentNoShow = recovery.noShowType === 'TALENT';

  const getIcon = (optionType: string) => {
    switch (optionType) {
      case 'RESCHEDULE_SAME_TALENT':
      case 'RESCHEDULE_NEW_TALENT':
        return Calendar;
      case 'CALL_BACK':
        return Phone;
      case 'REFUND':
        return DollarSign;
      default:
        return RefreshCw;
    }
  };

  return (
    <Card className={`p-5 border-2 ${
      isClientNoShow ? 'bg-yellow-50 border-yellow-300' : 'bg-red-50 border-red-300'
    }`}>
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
          isClientNoShow ? 'bg-yellow-100' : 'bg-red-100'
        }`}>
          <AlertTriangle className={`w-5 h-5 ${
            isClientNoShow ? 'text-yellow-700' : 'text-red-700'
          }`} />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className={`text-base font-medium ${
              isClientNoShow ? 'text-yellow-900' : 'text-red-900'
            }`}>
              {isClientNoShow ? 'Missed Consultation' : 'Consultation Issue'}
            </h4>
            <Badge className={`text-xs ${
              isClientNoShow 
                ? 'bg-yellow-600 text-white' 
                : 'bg-red-600 text-white'
            }`}>
              {isClientNoShow ? 'No-Show' : 'Talent Unavailable'}
            </Badge>
          </div>
          
          <p className={`text-sm ${
            isClientNoShow ? 'text-yellow-800' : 'text-red-800'
          }`}>
            {recovery.clientMessage}
          </p>
          
          <p className="text-xs text-gray-600 mt-2">
            Originally scheduled: {new Date(recovery.scheduledAt).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
      </div>

      {/* Locked tier (if paid) */}
      {recovery.lockedTier && (
        <div className="mb-4 p-3 bg-white border border-gray-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Badge className="bg-green-600 text-white text-xs">
              ✓ Already Paid
            </Badge>
            <span className="text-sm text-gray-900">
              {recovery.lockedTier.durationLabel} consultation ({recovery.lockedTier.price} {recovery.lockedTier.currency})
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            No additional payment required for rescheduling
          </p>
        </div>
      )}

      {/* Priority slots (if available) */}
      {recovery.prioritySlots && recovery.prioritySlots.length > 0 && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="text-sm font-medium text-blue-900 mb-2">
            Priority Slots Available
          </h5>
          <div className="space-y-2">
            {recovery.prioritySlots.map((slot, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-white border border-blue-200 rounded">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-900">
                      {new Date(slot.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })} at {slot.time}
                    </p>
                    <p className="text-xs text-blue-700">{slot.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recovery options */}
      <div className="space-y-2">
        <h5 className="text-sm font-medium text-gray-900 mb-3">
          How would you like to proceed?
        </h5>
        
        {recovery.options.map((option, index) => {
          if (!option.available) return null;
          
          const Icon = getIcon(option.type);
          
          return (
            <button
              key={index}
              onClick={() => onSelectOption(option.type)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                option.priority
                  ? 'border-blue-500 bg-blue-50 hover:bg-blue-100'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  option.priority ? 'bg-blue-500' : 'bg-gray-100'
                }`}>
                  <Icon className={`w-4 h-4 ${
                    option.priority ? 'text-white' : 'text-gray-600'
                  }`} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h6 className="text-sm font-medium text-gray-900">
                      {option.label}
                    </h6>
                    {option.priority && (
                      <Badge className="bg-blue-600 text-white text-xs">
                        Recommended
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-700">
                    {option.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* PM message (if any) */}
      {recovery.pmMessage && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-xs text-gray-700">
            <strong>From your project manager:</strong> {recovery.pmMessage}
          </p>
        </div>
      )}

      {/* Apology (client no-show) */}
      {isClientNoShow && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            We understand schedules change. Please choose a new time that works for you.
          </p>
        </div>
      )}

      {/* Apology (talent no-show) */}
      {isTalentNoShow && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            We sincerely apologize for this inconvenience. We're committed to making this right with priority rescheduling.
          </p>
        </div>
      )}
    </Card>
  );
}
