/**
 * FEED EMPTY STATE
 * 
 * Brak aktywności, brak projektu, brak uprawnień
 */

import { PackageX, Clock, Lock, Inbox } from 'lucide-react';

type EmptyStateType = 'new-project' | 'no-activity' | 'no-permission' | 'no-results';

type FeedEmptyStateProps = {
  type: EmptyStateType;
  nextUpdateAt?: string;
  onCreateProject?: () => void;
  onContact?: () => void;
};

export function FeedEmptyState({
  type,
  nextUpdateAt,
  onCreateProject,
  onContact,
}: FeedEmptyStateProps) {
  const config = getEmptyStateConfig(type);

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        {config.icon}
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {config.title}
      </h3>
      
      <p className="text-sm text-gray-600 mb-6 max-w-md">
        {config.description}
      </p>
      
      {nextUpdateAt && (
        <p className="text-xs text-gray-500 mb-4">
          Następna planowana aktualizacja:{' '}
          <span className="font-medium text-gray-700">
            {new Date(nextUpdateAt).toLocaleString('pl-PL')}
          </span>
        </p>
      )}
      
      {config.ctaLabel && config.onAction && (
        <button
          onClick={config.onAction(onCreateProject, onContact)}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          {config.ctaLabel}
        </button>
      )}
    </div>
  );
}

function getEmptyStateConfig(type: EmptyStateType) {
  switch (type) {
    case 'new-project':
      return {
        icon: <PackageX className="w-8 h-8 text-gray-400" />,
        title: 'Tu pojawi się historia prac nad projektem',
        description:
          'Na start: uzupełnij brief lub opłać zamówienie.',
        ctaLabel: 'Uzupełnij brief',
        onAction: (onCreate?: () => void, onContact?: () => void) => onCreate,
      };
    
    case 'no-activity':
      return {
        icon: <Clock className="w-8 h-8 text-gray-400" />,
        title: 'Brak nowych aktualizacji',
        description:
          'Projekt biegnie zgodnie z planem. Powiadomimy Cię o wszystkich zmianach.',
        ctaLabel: undefined,
        onAction: () => undefined,
      };
    
    case 'no-permission':
      return {
        icon: <Lock className="w-8 h-8 text-gray-400" />,
        title: 'Brak uprawnień do tego widoku',
        description:
          'Nie masz dostępu do tej sekcji aktywności.',
        ctaLabel: 'Skontaktuj się z administratorem',
        onAction: (onCreate?: () => void, onContact?: () => void) => onContact,
      };
    
    case 'no-results':
      return {
        icon: <Inbox className="w-8 h-8 text-gray-400" />,
        title: 'Brak wyników',
        description:
          'Nie znaleziono aktywności pasujących do wybranego filtra.',
        ctaLabel: undefined,
        onAction: () => undefined,
      };
    
    default:
      return {
        icon: <Inbox className="w-8 h-8 text-gray-400" />,
        title: 'Brak aktywności',
        description: '',
        ctaLabel: undefined,
        onAction: () => undefined,
      };
  }
}
