import { Badge } from './ui/badge';
import { AlertTriangle, Code, CheckCircle } from 'lucide-react';

type Environment = 'development' | 'staging' | 'production';

type EnvironmentBadgeProps = {
  environment?: Environment;
  showWarning?: boolean;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'inline';
};

export function EnvironmentBadge({ 
  environment = 'development', 
  showWarning = true,
  position = 'top-right' 
}: EnvironmentBadgeProps) {
  
  const envConfig = {
    development: {
      label: 'Development',
      icon: Code,
      className: 'bg-blue-100 text-blue-800 border-blue-300',
      dotClassName: 'bg-blue-500'
    },
    staging: {
      label: 'Staging',
      icon: AlertTriangle,
      className: 'bg-amber-100 text-amber-800 border-amber-300',
      dotClassName: 'bg-amber-500'
    },
    production: {
      label: 'Production',
      icon: CheckCircle,
      className: 'bg-green-100 text-green-800 border-green-300',
      dotClassName: 'bg-green-500'
    }
  };

  const config = envConfig[environment];
  const Icon = config.icon;

  const positionClasses = {
    'top-right': 'fixed top-4 right-4 z-50',
    'top-left': 'fixed top-4 left-4 z-50',
    'bottom-right': 'fixed bottom-4 right-4 z-50',
    'bottom-left': 'fixed bottom-4 left-4 z-50',
    'inline': ''
  };

  // Don't show in production (unless explicitly requested)
  if (environment === 'production' && !showWarning) {
    return null;
  }

  return (
    <div className={positionClasses[position]}>
      <Badge 
        className={`${config.className} flex items-center gap-2 px-3 py-1.5 shadow-lg border`}
      >
        <Icon className="w-3 h-3" />
        <span className="text-xs">{config.label}</span>
        <span className={`w-1.5 h-1.5 rounded-full ${config.dotClassName} animate-pulse`} />
      </Badge>
    </div>
  );
}

// Environment-specific warning banner
type EnvironmentWarningProps = {
  environment?: Environment;
  message?: string;
};

export function EnvironmentWarning({ 
  environment = 'development',
  message 
}: EnvironmentWarningProps) {
  
  if (environment === 'production') {
    return null;
  }

  const defaultMessages = {
    development: 'You are in development mode. Data is not persisted.',
    staging: 'This is a staging environment. Do not use production data.',
    production: ''
  };

  const warningConfig = {
    development: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-900',
      iconColor: 'text-blue-600'
    },
    staging: {
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-900',
      iconColor: 'text-amber-600'
    },
    production: {
      bgColor: '',
      borderColor: '',
      textColor: '',
      iconColor: ''
    }
  };

  const config = warningConfig[environment];

  return (
    <div className={`${config.bgColor} ${config.borderColor} border-b px-6 py-3`}>
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <AlertTriangle className={`w-4 h-4 ${config.iconColor}`} />
        <p className={`text-sm ${config.textColor}`}>
          {message || defaultMessages[environment]}
        </p>
        <EnvironmentBadge environment={environment} position="inline" />
      </div>
    </div>
  );
}
