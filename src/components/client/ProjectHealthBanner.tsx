/**
 * PROJECT HEALTH BANNER
 * 
 * Pokazuje status zdrowia projektu + 1 konkretne CTA dla klienta
 * FRIENDLY & CLEAR - bez technical jargon
 */

import { ProjectHealth } from '../../types/core';
import { 
  getProjectHealthColor, 
  getProjectHealthIcon, 
  formatDaysToDeadline 
} from '../../services/projectHealthService';
import { ChevronRight, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../ui/button';

type ProjectHealthBannerProps = {
  projectHealth: ProjectHealth;
  onCTAClick: () => void;
};

export function ProjectHealthBanner({ 
  projectHealth, 
  onCTAClick 
}: ProjectHealthBannerProps) {
  const Icon = projectHealth.status === 'ON_TRACK' 
    ? CheckCircle 
    : projectHealth.status === 'AWAITING_CLIENT' 
    ? Clock 
    : AlertCircle;
  
  const colorClass = getProjectHealthColor(projectHealth.status);
  const iconEmoji = getProjectHealthIcon(projectHealth.status);
  
  // Don't show banner if everything is on track and no action needed
  if (projectHealth.status === 'ON_TRACK' && projectHealth.ctaAction === 'NONE') {
    return null;
  }
  
  return (
    <div className={`bg-gradient-to-r ${colorClass} rounded-2xl p-6 mb-6 text-white shadow-lg`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold">
                  {iconEmoji} {projectHealth.status === 'ON_TRACK' && 'Wszystko w porządku'}
                  {projectHealth.status === 'AWAITING_CLIENT' && 'Czekamy na Ciebie'}
                  {projectHealth.status === 'AT_RISK' && 'Projekt wymaga uwagi'}
                  {projectHealth.status === 'RUSH_REQUIRED' && 'Wymagane szybkie działanie'}
                </h3>
                {projectHealth.confidenceLevel && (
                  <span className="text-xs bg-white/20 px-2 py-1 rounded">
                    {projectHealth.confidenceLevel}% pewności
                  </span>
                )}
              </div>
              <p className="text-sm text-white/90 mt-1">
                {projectHealth.explanationForClient}
              </p>
            </div>
          </div>
          
          {/* Timeline info */}
          {projectHealth.daysToDeadline !== undefined && (
            <div className="flex items-center gap-4 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>
                  {projectHealth.daysToDeadline < 0 
                    ? `Przekroczono termin o ${formatDaysToDeadline(projectHealth.daysToDeadline)}`
                    : `${formatDaysToDeadline(projectHealth.daysToDeadline)} do deadline`
                  }
                </span>
              </div>
              
              {projectHealth.delayDays && projectHealth.delayDays > 0 && (
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>
                    Opóźnienie: {projectHealth.delayDays} {projectHealth.delayDays === 1 ? 'dzień' : 'dni'}
                  </span>
                </div>
              )}
            </div>
          )}
          
          {/* CTA Button */}
          {projectHealth.ctaAction !== 'NONE' && (
            <div className="mt-4">
              <Button
                onClick={onCTAClick}
                className="bg-white text-gray-900 hover:bg-gray-100 font-medium px-6 py-3 rounded-lg flex items-center gap-2 shadow-md"
              >
                {projectHealth.ctaLabel}
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
      
      {/* Info Box (jeśli AT_RISK lub RUSH) */}
      {(projectHealth.status === 'AT_RISK' || projectHealth.status === 'RUSH_REQUIRED') && (
        <div className="mt-4 p-3 bg-white/10 rounded-lg backdrop-blur-sm">
          <p className="text-sm text-white">
            💡 <strong>Nie martw się!</strong> Mamy kilka opcji, żeby dotrzymać termin lub 
            {projectHealth.status === 'RUSH_REQUIRED' ? ' przyspieszyć realizację.' : ' dostosować plan.'}
            {' '}Kliknij powyżej, żeby zobaczyć konkretne propozycje.
          </p>
        </div>
      )}
      
      {/* Info Box (jeśli AWAITING_CLIENT) */}
      {projectHealth.status === 'AWAITING_CLIENT' && (
        <div className="mt-4 p-3 bg-white/10 rounded-lg backdrop-blur-sm">
          <p className="text-sm text-white">
            ⏱️ <strong>Twoja szybka decyzja pomaga utrzymać termin.</strong> Im szybciej 
            odpowiesz, tym pewniej zrealizujemy projekt w pierwotnym czasie.
          </p>
        </div>
      )}
    </div>
  );
}
