/**
 * PROJECT IDENTITY HEADER
 * 
 * Shows project identity: client, type, status, key metadata
 */

import { Building2, Clock, Zap, Globe } from 'lucide-react';
import { Order } from '../../types/core';

type ProjectIdentityHeaderProps = {
  order: Order;
  language: 'pl' | 'en';
};

export function ProjectIdentityHeader({ order, language }: ProjectIdentityHeaderProps) {
  // Determine industry from client or package
  const industry = order.brief?.industry || 'Production';
  
  // Format created date
  const createdAgo = () => {
    const now = new Date();
    const created = new Date(order.createdAt);
    const diffMs = now.getTime() - created.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return language === 'pl' ? `${diffMins}min temu` : `${diffMins}min ago`;
    }
    if (diffHours < 24) {
      return language === 'pl' ? `${diffHours}h temu` : `${diffHours}h ago`;
    }
    return language === 'pl' ? `${diffDays}d temu` : `${diffDays}d ago`;
  };

  // Deadline display
  const deadlineDisplay = order.expectedEndDate 
    ? new Date(order.expectedEndDate).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : (language === 'pl' ? 'Do ustalenia' : 'TBD');

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      {/* Client + Industry */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {order.clientName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full">
                {industry}
              </span>
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <div className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
          {language === 'pl' ? 'Nowa oferta' : 'New offer'}
        </div>
      </div>

      {/* Project Type */}
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-1">
          {language === 'pl' ? 'Typ projektu:' : 'Project type:'}
        </div>
        <div className="text-lg font-semibold text-gray-900">
          {order.packageName}
        </div>
      </div>

      {/* Meta Row */}
      <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-200">
        {/* Deadline */}
        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">
            {language === 'pl' ? 'Deadline:' : 'Deadline:'}
          </span>
          <span className="font-medium text-gray-900">{deadlineDisplay}</span>
        </div>

        {/* Rush/Standard */}
        <div className="flex items-center gap-2 text-sm">
          {order.rushDelivery ? (
            <>
              <Zap className="w-4 h-4 text-orange-500" />
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 font-medium rounded-full">
                {language === 'pl' ? 'RUSH' : 'RUSH'}
              </span>
            </>
          ) : (
            <>
              <Clock className="w-4 h-4 text-green-500" />
              <span className="px-2 py-0.5 bg-green-100 text-green-700 font-medium rounded-full">
                {language === 'pl' ? 'Standard' : 'Standard'}
              </span>
            </>
          )}
        </div>

        {/* Timezone */}
        <div className="flex items-center gap-2 text-sm">
          <Globe className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">
            {order.pmOfferTimezone || 'CET'}
          </span>
        </div>

        {/* Created */}
        <div className="flex items-center gap-2 text-sm">
          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
          <span className="text-gray-600">
            {language === 'pl' ? 'Utworzono' : 'Created'} {createdAgo()}
          </span>
        </div>
      </div>
    </div>
  );
}
