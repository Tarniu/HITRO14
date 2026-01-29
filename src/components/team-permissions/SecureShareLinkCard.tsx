import { useState } from 'react';
import { Link as LinkIcon, Copy, Eye, Calendar, Trash2, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { SecureShareLink } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type SecureShareLinkCardProps = {
  link: SecureShareLink;
  onRevoke: (linkId: string) => void;
};

export function SecureShareLinkCard({ link, onRevoke }: SecureShareLinkCardProps) {
  const { language } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(link.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatExpiry = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffMs = expiry.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMs < 0) return language === 'pl' ? 'Wygasł' : 'Expired';
    if (diffHours < 24) return `${diffHours}${language === 'pl' ? 'h pozostało' : 'h left'}`;
    return `${diffDays}${language === 'pl' ? 'd pozostało' : 'd left'}`;
  };

  const isExpired = new Date(link.expiresAt) < new Date();

  return (
    <div className={`p-4 rounded-lg border ${isExpired ? 'bg-gray-50 border-gray-300' : 'bg-blue-50 border-blue-200'}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <LinkIcon className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-900">
              {language === 'pl' ? 'Link do udostępniania' : 'Share Link'}
            </span>
            <Badge className={link.accessLevel === 'viewer' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'}>
              {link.accessLevel.toUpperCase()}
            </Badge>
            {!link.isActive && (
              <Badge className="bg-red-100 text-red-800 text-xs">
                {language === 'pl' ? 'Nieaktywny' : 'Inactive'}
              </Badge>
            )}
            {isExpired && (
              <Badge className="bg-gray-100 text-gray-800 text-xs">
                {language === 'pl' ? 'Wygasł' : 'Expired'}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-600 mb-2">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatExpiry(link.expiresAt)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {link.accessCount} {language === 'pl' ? 'wyświetleń' : 'views'}
            </span>
          </div>

          {/* Features */}
          <div className="flex gap-2 mb-2">
            {link.watermarkEnabled && (
              <Badge variant="outline" className="text-xs">
                {language === 'pl' ? 'Znak wodny' : 'Watermark'}
              </Badge>
            )}
            {link.downloadBlocked && (
              <Badge variant="outline" className="text-xs">
                {language === 'pl' ? 'Bez pobierania' : 'No downloads'}
              </Badge>
            )}
          </div>

          {/* URL */}
          <div className="flex items-center gap-2 p-2 bg-white border border-gray-300 rounded text-xs font-mono">
            <span className="flex-1 truncate text-gray-700">{link.url}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="flex-shrink-0"
            >
              {copied ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {link.isActive && !isExpired && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm(language === 'pl' 
                ? 'Czy na pewno chcesz dezaktywować ten link? Osoby z tym linkiem stracą dostęp.' 
                : 'Are you sure you want to revoke this link? People with this link will lose access.')) {
                onRevoke(link.id);
              }
            }}
            className="ml-2"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        )}
      </div>

      {link.lastAccessedAt && (
        <p className="text-xs text-gray-500">
          {language === 'pl' ? 'Ostatnio użyty:' : 'Last accessed:'}{' '}
          {new Date(link.lastAccessedAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}
