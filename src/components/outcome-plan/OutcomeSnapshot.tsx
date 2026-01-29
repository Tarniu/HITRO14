/**
 * OUTCOME SNAPSHOT
 * 
 * Uproszczony widok Outcome Plan dla talentów
 * Pokazuje tylko kluczowe informacje bez wrażliwych danych
 */

import React from 'react';
import { OutcomePlan } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { generateOutcomeSnapshot } from '../../services/outcomePlanService';
import { Target, TrendingUp, MousePointer, Globe, AlertCircle } from 'lucide-react';

interface OutcomeSnapshotProps {
  plan: OutcomePlan;
}

export function OutcomeSnapshot({ plan }: OutcomeSnapshotProps) {
  const { lang } = useI18n();

  const snapshot = generateOutcomeSnapshot(plan, lang);

  return (
    <div className="space-y-6">
      {/* Version badge */}
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          {lang === 'pl' ? 'Wersja' : 'Version'} {snapshot.version}
        </Badge>
        
        {snapshot.approvedAt && (
          <p className="text-xs text-gray-500">
            {lang === 'pl' ? 'Zatwierdzony' : 'Approved'}: {new Date(snapshot.approvedAt).toLocaleDateString(lang)}
          </p>
        )}
      </div>

      {/* Goal */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <Target className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium mb-2">
              {lang === 'pl' ? 'Cel projektu' : 'Project goal'}
            </h3>
            <p className="text-gray-700">
              {snapshot.goal || (lang === 'pl' ? 'Nie określono celu' : 'Goal not specified')}
            </p>
          </div>
        </div>
      </Card>

      {/* Primary KPI */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium mb-2">
              {lang === 'pl' ? 'Główny wskaźnik sukcesu' : 'Primary success metric'}
            </h3>
            <p className="text-gray-700">
              {snapshot.primaryKPI || (lang === 'pl' ? 'Nie określono KPI' : 'KPI not specified')}
            </p>
          </div>
        </div>
      </Card>

      {/* Primary CTA */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <MousePointer className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium mb-2">
              {lang === 'pl' ? 'Główne call-to-action' : 'Primary call-to-action'}
            </h3>
            <p className="text-gray-700">
              {snapshot.primaryCTA || (lang === 'pl' ? 'Nie określono CTA' : 'CTA not specified')}
            </p>
          </div>
        </div>
      </Card>

      {/* Channels */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
            <Globe className="w-5 h-5 text-orange-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium mb-2">
              {lang === 'pl' ? 'Kanały dystrybucji' : 'Distribution channels'}
            </h3>
            {snapshot.channels && snapshot.channels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {snapshot.channels.map((channel, idx) => (
                  <Badge key={idx} variant="outline">
                    {channel}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">
                {lang === 'pl' ? 'Nie określono kanałów' : 'Channels not specified'}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Style constraints (if any) */}
      {snapshot.styleConstraints && (
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium mb-2 text-yellow-900">
                {lang === 'pl' ? 'Ważne ograniczenia' : 'Important constraints'}
              </h3>
              <p className="text-yellow-800">
                {snapshot.styleConstraints}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Info box */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-900">
          <strong>{lang === 'pl' ? 'To jest uproszczony widok.' : 'This is simplified view.'}</strong>{' '}
          {lang === 'pl'
            ? 'Pełne informacje strategiczne są dostępne dla klienta i PM. Ty widzisz tylko to, co jest ważne dla realizacji projektu.'
            : 'Full strategic information is available to client and PM. You only see what\'s important for project execution.'}
        </p>
      </Card>
    </div>
  );
}

export default OutcomeSnapshot;
