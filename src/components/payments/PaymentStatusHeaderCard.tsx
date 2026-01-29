import { CheckCircle, Clock, AlertTriangle, RefreshCw, Copy, Check } from 'lucide-react';
import { PaymentStatus, ProjectGate } from '../../types/payments';
import { useState } from 'react';

type PaymentStatusHeaderCardProps = {
  orderId: string;
  orderCreatedAt: string;
  paymentStatus: PaymentStatus;
  gates: ProjectGate[];
  timezone?: string;
};

export function PaymentStatusHeaderCard({
  orderId,
  orderCreatedAt,
  paymentStatus,
  gates,
  timezone = 'Europe/Warsaw'
}: PaymentStatusHeaderCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyOrderId = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusConfig = (status: PaymentStatus) => {
    switch (status) {
      case 'PAID':
        return {
          icon: CheckCircle,
          color: 'from-green-500 to-emerald-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800',
          badgeColor: 'bg-green-100 text-green-800',
          title: 'Wszystko opłacone',
          message: 'Produkcja może iść bez blokad. Wszystkie płatności zostały zrealizowane.'
        };
      case 'PENDING':
        return {
          icon: Clock,
          color: 'from-orange-500 to-amber-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          textColor: 'text-orange-800',
          badgeColor: 'bg-orange-100 text-orange-800',
          title: 'Czekamy na Twoją płatność',
          message: 'Opłać zamówienie, żeby uruchomić produkcję i przypisać zespół.'
        };
      case 'OVERDUE':
        return {
          icon: AlertTriangle,
          color: 'from-red-500 to-rose-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
          badgeColor: 'bg-red-100 text-red-800',
          title: 'Płatność po terminie',
          message: 'Projekt jest wstrzymany do czasu opłacenia. Skontaktuj się z nami, jeśli potrzebujesz wsparcia.'
        };
      case 'REFUND_PENDING':
        return {
          icon: RefreshCw,
          color: 'from-blue-500 to-indigo-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          textColor: 'text-blue-800',
          badgeColor: 'bg-blue-100 text-blue-800',
          title: 'Zwrot w toku',
          message: 'Pokażemy Ci potwierdzenie, gdy zwrot wyjdzie z systemu płatności.'
        };
      case 'PARTIAL':
        return {
          icon: Clock,
          color: 'from-yellow-500 to-orange-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800',
          badgeColor: 'bg-yellow-100 text-yellow-800',
          title: 'Opłacono częściowo',
          message: 'Pozostała kwota wymaga opłacenia przed kontynuacją niektórych etapów.'
        };
    }
  };

  const config = getStatusConfig(paymentStatus);
  const StatusIcon = config.icon;

  const blockingGates = gates.filter(g => g.isBlocking);

  return (
    <div className={`rounded-xl border-2 ${config.borderColor} ${config.bgColor} p-6 mb-6`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 bg-gradient-to-br ${config.color} rounded-xl flex items-center justify-center`}>
            <StatusIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{config.title}</h2>
            <p className={`text-sm ${config.textColor} mt-1`}>{config.message}</p>
          </div>
        </div>
        <div className={`px-3 py-1.5 ${config.badgeColor} rounded-lg text-sm font-medium`}>
          {paymentStatus.replace('_', ' ')}
        </div>
      </div>

      {/* Order Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Order ID</p>
          <div className="flex items-center gap-2">
            <span className="font-mono font-medium text-gray-900">#{orderId}</span>
            <button
              onClick={handleCopyOrderId}
              className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Copy Order ID"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Created</p>
          <p className="font-medium text-gray-900">
            {new Date(orderCreatedAt).toLocaleString('pl-PL', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: timezone
            })}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{timezone}</p>
        </div>
      </div>

      {/* Project Gates (What blocks the project) */}
      {blockingGates.length > 0 && (
        <div className="bg-white rounded-lg p-4 border-2 border-orange-200">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h3 className="font-semibold text-gray-900">Co blokuje start projektu</h3>
          </div>
          <div className="space-y-2">
            {blockingGates.map((gate, index) => (
              <div key={index} className="flex items-start gap-3 pb-2 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-orange-600">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm">{gate.label}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{gate.description}</p>
                  {gate.actionRequired && (
                    <p className="text-xs text-orange-600 mt-1 font-medium">→ {gate.actionRequired}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Clear */}
      {blockingGates.length === 0 && paymentStatus === 'PAID' && (
        <div className="bg-white rounded-lg p-4 border-2 border-green-200">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="font-medium text-green-900">Brak blokad — projekt gotowy do produkcji</p>
          </div>
        </div>
      )}
    </div>
  );
}
