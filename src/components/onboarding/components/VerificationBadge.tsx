import { Shield, CheckCircle, AlertCircle } from 'lucide-react';

interface VerificationBadgeProps {
  level: number; // 0-3
  compact?: boolean;
}

export function VerificationBadge({ level, compact = false }: VerificationBadgeProps) {
  const config = {
    0: {
      label: { pl: 'Niezweryfikowany', en: 'Unverified' },
      color: 'gray',
      bgClass: 'bg-gray-100',
      textClass: 'text-gray-600',
      icon: AlertCircle,
    },
    1: {
      label: { pl: 'Tożsamość potwierdzona', en: 'Identity Verified' },
      color: 'blue',
      bgClass: 'bg-blue-100',
      textClass: 'text-blue-700',
      icon: Shield,
    },
    2: {
      label: { pl: 'Umiejętności potwierdzone', en: 'Skill Verified' },
      color: 'purple',
      bgClass: 'bg-purple-100',
      textClass: 'text-purple-700',
      icon: CheckCircle,
    },
    3: {
      label: { pl: 'HITRO Certified', en: 'HITRO Certified' },
      color: 'green',
      bgClass: 'bg-green-100',
      textClass: 'text-green-700',
      icon: CheckCircle,
    },
  };

  const current = config[level as keyof typeof config] || config[0];
  const Icon = current.icon;

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${current.bgClass}`}>
        <Icon className={`w-3.5 h-3.5 ${current.textClass}`} />
        <span className={`text-xs font-medium ${current.textClass}`}>
          Level {level}/3
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg ${current.bgClass} border border-${current.color}-200`}>
      <Icon className={`w-4 h-4 ${current.textClass}`} />
      <div className="flex flex-col">
        <span className={`text-xs font-semibold ${current.textClass}`}>
          Verification: Level {level}/3
        </span>
        <span className={`text-[10px] ${current.textClass} opacity-80`}>
          {current.label.pl}
        </span>
      </div>
    </div>
  );
}
