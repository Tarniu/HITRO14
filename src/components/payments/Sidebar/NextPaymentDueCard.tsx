import { DollarSign, Clock, AlertTriangle, Zap } from 'lucide-react';
import { NextPaymentDue } from '../../../types/payments';

type NextPaymentDueCardProps = {
  payment: NextPaymentDue | null;
};

export function NextPaymentDueCard({ payment }: NextPaymentDueCardProps) {
  if (!payment) {
    return (
      <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900">Płatności</h3>
        </div>
        <div className="text-center py-4">
          <p className="text-sm text-gray-600">Brak oczekujących płatności</p>
          <p className="text-xs text-gray-500 mt-1">Wszystko opłacone ✓</p>
        </div>
      </div>
    );
  }

  const daysUntilDue = Math.ceil(
    (new Date(payment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const isUrgent = daysUntilDue <= 3;
  const isOverdue = payment.isOverdue;

  return (
    <div className={`rounded-xl border-2 overflow-hidden ${
      isOverdue 
        ? 'bg-red-50 border-red-300' 
        : isUrgent 
        ? 'bg-orange-50 border-orange-300'
        : 'bg-white border-gray-200'
    }`}>
      {/* Header */}
      <div className={`border-b px-6 py-4 ${
        isOverdue 
          ? 'bg-red-100 border-red-200' 
          : isUrgent 
          ? 'bg-orange-100 border-orange-200'
          : 'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            isOverdue 
              ? 'bg-red-200' 
              : isUrgent 
              ? 'bg-orange-200'
              : 'bg-purple-100'
          }`}>
            {isOverdue || isUrgent ? (
              <AlertTriangle className={`w-5 h-5 ${isOverdue ? 'text-red-700' : 'text-orange-700'}`} />
            ) : (
              <DollarSign className="w-5 h-5 text-purple-600" />
            )}
          </div>
          <div>
            <h3 className={`font-semibold ${
              isOverdue ? 'text-red-900' : isUrgent ? 'text-orange-900' : 'text-gray-900'
            }`}>
              {isOverdue ? 'Płatność po terminie' : 'Następna płatność'}
            </h3>
            {!isOverdue && (
              <p className={`text-xs ${isUrgent ? 'text-orange-700' : 'text-gray-600'}`}>
                {isUrgent ? '⚡ Pilne' : 'Planowane'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Amount */}
        <div className="mb-4">
          <p className="text-xs text-gray-600 mb-1">Kwota do zapłaty</p>
          <p className={`text-3xl font-bold ${
            isOverdue ? 'text-red-900' : isUrgent ? 'text-orange-900' : 'text-gray-900'
          }`}>
            {payment.amount.toLocaleString('pl-PL')} PLN
          </p>
        </div>

        {/* Type */}
        <div className="mb-4">
          <p className="text-xs text-gray-600 mb-1">Typ płatności</p>
          <p className="text-sm font-medium text-gray-900">{payment.description}</p>
        </div>

        {/* Due date */}
        <div className={`rounded-lg p-3 mb-4 ${
          isOverdue 
            ? 'bg-red-100 border border-red-200' 
            : isUrgent 
            ? 'bg-orange-100 border border-orange-200'
            : 'bg-gray-100'
        }`}>
          <div className="flex items-center gap-2">
            <Clock className={`w-4 h-4 ${
              isOverdue ? 'text-red-700' : isUrgent ? 'text-orange-700' : 'text-gray-600'
            }`} />
            <div className="flex-1">
              <p className={`text-xs ${
                isOverdue ? 'text-red-700' : isUrgent ? 'text-orange-700' : 'text-gray-600'
              }`}>
                {isOverdue ? 'Termin minął' : 'Termin płatności'}
              </p>
              <p className={`text-sm font-medium ${
                isOverdue ? 'text-red-900' : isUrgent ? 'text-orange-900' : 'text-gray-900'
              }`}>
                {new Date(payment.dueDate).toLocaleDateString('pl-PL', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                })}
              </p>
            </div>
            {!isOverdue && isUrgent && (
              <span className="px-2 py-1 bg-orange-200 text-orange-900 rounded text-xs font-bold">
                {daysUntilDue}d
              </span>
            )}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={payment.ctaAction}
          className={`w-full py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${
            isOverdue
              ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-700 hover:to-rose-700'
              : isUrgent
              ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white hover:from-orange-700 hover:to-amber-700'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'
          }`}
        >
          {isUrgent && <Zap className="w-4 h-4" />}
          {payment.ctaLabel}
        </button>

        {/* Urgency message */}
        {isOverdue && (
          <p className="text-xs text-red-700 text-center mt-3">
            Projekt jest wstrzymany do czasu opłacenia
          </p>
        )}
        {isUrgent && !isOverdue && (
          <p className="text-xs text-orange-700 text-center mt-3">
            Opłać w ciągu {daysUntilDue} dni, żeby uniknąć wstrzymania projektu
          </p>
        )}
      </div>
    </div>
  );
}
