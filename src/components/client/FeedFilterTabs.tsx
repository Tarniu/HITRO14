/**
 * FEED FILTER TABS
 * 
 * All / Important / Payments / Approvals / Files / Crew / Legal
 */

import { FeedFilter } from '../../types/activityFeed';
import { 
  Filter, 
  Star, 
  CreditCard, 
  CheckCircle, 
  FileText, 
  Users, 
  Scale 
} from 'lucide-react';

type FeedFilterTabsProps = {
  activeFilter: FeedFilter;
  onFilterChange: (filter: FeedFilter) => void;
  counts?: Partial<Record<FeedFilter, number>>;
};

export function FeedFilterTabs({
  activeFilter,
  onFilterChange,
  counts = {},
}: FeedFilterTabsProps) {
  const filters: Array<{
    id: FeedFilter;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'all', label: 'Wszystko', icon: <Filter className="w-4 h-4" /> },
    { id: 'important', label: 'Ważne', icon: <Star className="w-4 h-4" /> },
    { id: 'payments', label: 'Płatności', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'approvals', label: 'Akceptacje', icon: <CheckCircle className="w-4 h-4" /> },
    { id: 'files', label: 'Pliki', icon: <FileText className="w-4 h-4" /> },
    { id: 'crew', label: 'Ekipa', icon: <Users className="w-4 h-4" /> },
    { id: 'legal', label: 'Legal', icon: <Scale className="w-4 h-4" /> },
  ];

  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="flex gap-2 px-4 pt-3 overflow-x-auto">
        {filters.map((filter) => {
          const count = counts[filter.id] || 0;
          const isActive = activeFilter === filter.id;
          
          return (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-t-lg border-b-2 transition-colors whitespace-nowrap
                ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }
              `}
            >
              {filter.icon}
              <span className="text-sm font-medium">{filter.label}</span>
              {count > 0 && (
                <span
                  className={`
                    text-xs px-2 py-0.5 rounded-full
                    ${isActive ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-700'}
                  `}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
