import { useState } from 'react';
import { X, Clock, Calendar, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { UnifiedConsultation, hasYearMismatch, isPastButNeedsUpdate } from '../../hooks/useUnifiedConsultations';
import { useI18n } from '../../contexts/I18nContext';

type CallsDataInspectorProps = {
  consultations: UnifiedConsultation[];
  isOpen: boolean;
  onClose: () => void;
};

export function CallsDataInspector({ consultations, isOpen, onClose }: CallsDataInspectorProps) {
  const { language } = useI18n();
  const [selectedConsultation, setSelectedConsultation] = useState<string | null>(null);

  if (!isOpen) return null;

  const now = new Date();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AWAITING': return 'text-yellow-600';
      case 'CONFIRMED': return 'text-green-600';
      case 'COMPLETED': return 'text-blue-600';
      case 'CANCELLED': return 'text-gray-600';
      case 'NO_SHOW': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const formatISOWithTimezone = (isoString: string) => {
    const date = new Date(isoString);
    return {
      iso: isoString,
      local: date.toLocaleString('pl-PL', { 
        dateStyle: 'full', 
        timeStyle: 'long',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone 
      }),
      timestamp: date.getTime(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  };

  const calculateTimeDiff = (scheduledDateTime: string) => {
    const scheduled = new Date(scheduledDateTime);
    const diffMs = scheduled.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return {
      ms: diffMs,
      days: diffDays,
      hours: diffHours,
      minutes: diffMinutes,
      isPast: diffMs < 0,
      readable: diffMs < 0 
        ? `${Math.abs(diffDays)}d ${Math.abs(diffHours)}h ago` 
        : `in ${diffDays}d ${diffHours}h ${diffMinutes}m`
    };
  };

  const selected = selectedConsultation 
    ? consultations.find(c => c.id === selectedConsultation) 
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-end">
      {/* Drawer */}
      <div className="w-full md:w-2/3 lg:w-1/2 h-full bg-white shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              🔧 Calls Data Inspector
              <span className="text-xs bg-yellow-500 text-black px-2 py-0.5 rounded">DEV</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Debug consultation data · {consultations.length} total
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Time Info */}
        <div className="bg-blue-50 border-b border-blue-200 px-6 py-3">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-blue-900">Current System Time:</span>
            <code className="bg-white px-2 py-0.5 rounded text-blue-800 border border-blue-200">
              {now.toISOString()}
            </code>
          </div>
          <div className="text-xs text-blue-700 mt-1 ml-6">
            Local: {now.toLocaleString('pl-PL', { dateStyle: 'full', timeStyle: 'long' })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {/* List View */}
          {!selected && (
            <div className="p-6 space-y-4">
              {consultations.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Info className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No consultations to inspect</p>
                </div>
              )}

              {consultations.map((consultation) => {
                const timeDiff = calculateTimeDiff(consultation.scheduledDateTime);
                const yearMismatch = hasYearMismatch(consultation);
                const needsUpdate = isPastButNeedsUpdate(consultation);

                return (
                  <div
                    key={consultation.id}
                    onClick={() => setSelectedConsultation(consultation.id)}
                    className="border border-gray-200 rounded-lg p-4 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900 mb-1">
                          {consultation.type}
                        </h3>
                        {consultation.relatedTo && (
                          <p className="text-xs text-gray-600">
                            {consultation.relatedTo.type}: {consultation.relatedTo.name}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs font-semibold ${getStatusColor(consultation.status)}`}>
                        {consultation.status}
                      </span>
                    </div>

                    {/* Date Info */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <code className="bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                          {consultation.scheduledDateTime}
                        </code>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className={timeDiff.isPast ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                          {timeDiff.readable}
                        </span>
                        <span className="text-gray-500">
                          ({timeDiff.days}d, {timeDiff.hours}h, {timeDiff.minutes}m)
                        </span>
                      </div>
                    </div>

                    {/* Warnings */}
                    <div className="mt-3 space-y-1">
                      {yearMismatch && (
                        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                          <AlertTriangle className="w-3 h-3" />
                          <span className="font-medium">YEAR MISMATCH DETECTED</span>
                        </div>
                      )}
                      {needsUpdate && !yearMismatch && (
                        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                          <AlertTriangle className="w-3 h-3" />
                          <span className="font-medium">NEEDS UPDATE</span>
                        </div>
                      )}
                      {!timeDiff.isPast && (
                        <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                          <CheckCircle className="w-3 h-3" />
                          <span className="font-medium">UPCOMING</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Detail View */}
          {selected && (
            <div className="p-6">
              <button
                onClick={() => setSelectedConsultation(null)}
                className="text-sm text-indigo-600 hover:text-indigo-700 mb-4"
              >
                ← Back to list
              </button>

              <div className="space-y-6">
                {/* Raw JSON */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Raw Data</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-auto max-h-96">
                    {JSON.stringify(selected, null, 2)}
                  </pre>
                </div>

                {/* Parsed Date Info */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Parsed Date Info</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3 text-xs">
                    {(() => {
                      const parsed = formatISOWithTimezone(selected.scheduledDateTime);
                      const timeDiff = calculateTimeDiff(selected.scheduledDateTime);
                      return (
                        <>
                          <div>
                            <span className="text-gray-600 font-medium">ISO String:</span>
                            <code className="block bg-white px-2 py-1 rounded mt-1 text-blue-800">
                              {parsed.iso}
                            </code>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Local Time:</span>
                            <code className="block bg-white px-2 py-1 rounded mt-1 text-blue-800">
                              {parsed.local}
                            </code>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Timestamp:</span>
                            <code className="block bg-white px-2 py-1 rounded mt-1 text-blue-800">
                              {parsed.timestamp} ms
                            </code>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Timezone:</span>
                            <code className="block bg-white px-2 py-1 rounded mt-1 text-blue-800">
                              {parsed.timezone}
                            </code>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Time Difference:</span>
                            <code className="block bg-white px-2 py-1 rounded mt-1 text-blue-800">
                              {timeDiff.readable} ({timeDiff.ms} ms)
                            </code>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Status Checks */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Status Checks</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-xs font-medium text-gray-700">hasYearMismatch()</span>
                      <span className={`text-xs font-semibold ${hasYearMismatch(selected) ? 'text-red-600' : 'text-green-600'}`}>
                        {hasYearMismatch(selected) ? '⚠️ TRUE' : '✓ FALSE'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-xs font-medium text-gray-700">isPastButNeedsUpdate()</span>
                      <span className={`text-xs font-semibold ${isPastButNeedsUpdate(selected) ? 'text-amber-600' : 'text-green-600'}`}>
                        {isPastButNeedsUpdate(selected) ? '⚠️ TRUE' : '✓ FALSE'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-xs font-medium text-gray-700">isUpcoming</span>
                      <span className={`text-xs font-semibold ${new Date(selected.scheduledDateTime) >= now ? 'text-green-600' : 'text-red-600'}`}>
                        {new Date(selected.scheduledDateTime) >= now ? '✓ TRUE' : '⚠️ FALSE'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
