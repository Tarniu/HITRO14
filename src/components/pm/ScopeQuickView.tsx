/**
 * SCOPE QUICK VIEW
 * 
 * Compact card showing project scope overview
 */

import { Package, FileText, AlertCircle } from 'lucide-react';
import { Order } from '../../types/core';

type ScopeQuickViewProps = {
  order: Order;
  language: 'pl' | 'en';
  onExpandClick?: () => void;
};

export function ScopeQuickView({ order, language, onExpandClick }: ScopeQuickViewProps) {
  // Determine scope type
  const scopeType = order.customScope 
    ? (language === 'pl' ? 'Custom Build' : 'Custom Build')
    : (language === 'pl' ? 'Pakiet standardowy' : 'Standard Package');

  // Extract deliverables (max 3)
  const deliverables: string[] = [];
  
  if (order.tasks && order.tasks.length > 0) {
    // Get unique deliverable types from tasks
    const taskTypes = [...new Set(order.tasks.map(t => t.name))].slice(0, 3);
    deliverables.push(...taskTypes);
  } else {
    // Fallback to package name
    deliverables.push(order.packageName);
  }

  // Count variants (if applicable)
  const variantsCount = order.customizations?.variants || 0;
  const variantsDisplay = variantsCount === 0 
    ? (language === 'pl' ? 'Brak' : 'None')
    : variantsCount <= 5
    ? `${variantsCount}`
    : `${variantsCount} (complex)`;

  // Production complexity
  const complexity = order.scopeRisk === 'HIGH' 
    ? { label: language === 'pl' ? 'Wysoka' : 'High', color: 'red' }
    : order.scopeRisk === 'MEDIUM'
    ? { label: language === 'pl' ? 'Średnia' : 'Medium', color: 'orange' }
    : { label: language === 'pl' ? 'Niska' : 'Low', color: 'green' };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-900">
            {language === 'pl' ? 'Przegląd scope' : 'Scope Overview'}
          </h3>
        </div>
      </div>

      {/* Scope Type */}
      <div>
        <div className="text-sm text-gray-600 mb-1">
          {language === 'pl' ? 'Typ scope:' : 'Scope type:'}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900">{scopeType}</span>
          {order.customScope && (
            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
              {language === 'pl' ? 'Custom' : 'Custom'}
            </span>
          )}
        </div>
        {order.customScope && (
          <div className="text-xs text-gray-500 mt-1">
            {language === 'pl' 
              ? 'Wymagania niestandardowe - bliższa współpraca z klientem'
              : 'Custom requirements - closer client collaboration'}
          </div>
        )}
      </div>

      {/* Deliverables */}
      <div>
        <div className="text-sm text-gray-600 mb-2">
          {language === 'pl' ? 'Deliverables:' : 'Deliverables:'}
        </div>
        <ul className="space-y-1.5">
          {deliverables.slice(0, 3).map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-1.5 flex-shrink-0"></div>
              <span className="text-gray-700">{item}</span>
            </li>
          ))}
        </ul>
        {order.tasks && order.tasks.length > 3 && (
          <div className="text-xs text-gray-500 mt-2">
            +{order.tasks.length - 3} {language === 'pl' ? 'więcej zadań' : 'more tasks'}
          </div>
        )}
      </div>

      {/* Variants */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <span className="text-sm text-gray-600">
          {language === 'pl' ? 'Warianty:' : 'Variants:'}
        </span>
        <span className={`font-medium text-sm ${
          variantsCount > 5 ? 'text-orange-600' : 'text-gray-900'
        }`}>
          {variantsDisplay}
        </span>
      </div>

      {/* Production Complexity */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">
            {language === 'pl' ? 'Złożoność produkcji:' : 'Production complexity:'}
          </span>
          <button className="p-0.5 hover:bg-gray-100 rounded transition-colors group relative">
            <AlertCircle className="w-3.5 h-3.5 text-gray-400" />
            
            {/* Tooltip */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 bg-gray-900 text-white text-xs rounded-lg p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {language === 'pl' 
                ? 'Ocena bazująca na scope risk, crew size, timeline'
                : 'Assessment based on scope risk, crew size, timeline'}
              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-0.5 w-2 h-2 bg-gray-900 rotate-45"></div>
            </div>
          </button>
        </div>

        <span className={`
          px-3 py-1 rounded-full text-sm font-medium
          ${complexity.color === 'red' ? 'bg-red-100 text-red-700 border border-red-300' :
            complexity.color === 'orange' ? 'bg-orange-100 text-orange-700 border border-orange-300' :
            'bg-green-100 text-green-700 border border-green-300'}
        `}>
          {complexity.label}
        </span>
      </div>

      {/* Expand Link */}
      {onExpandClick && (
        <button
          onClick={onExpandClick}
          className="w-full pt-3 border-t border-gray-200 text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors"
        >
          {language === 'pl' ? 'Zobacz pełny scope →' : 'View full scope →'}
        </button>
      )}
    </div>
  );
}
