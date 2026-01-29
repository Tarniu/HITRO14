import { Order, Brand } from '../../App';
import { getKeyBrandAssets, brandHasAssets, BRAND_ASSET_TYPE_LABELS } from '../../types/userProfile';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ExternalLink, Copy, Check, AlertCircle, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { requestBrandAssetsFromClient } from '../../services/brandDirectoryService';
import { copyToClipboard } from '../../utils/clipboardHelper';

type OrderBrandAssetsWidgetProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent' | 'production_manager';
  language?: 'pl' | 'en';
  currentUserId: string;
  currentUserName: string;
  onNavigateToBrandProfile?: () => void; // Navigate to full brand profile
};

export function OrderBrandAssetsWidget({
  order,
  viewMode,
  language = 'pl',
  currentUserId,
  currentUserName,
  onNavigateToBrandProfile,
}: OrderBrandAssetsWidgetProps) {
  const [copied, setCopied] = useState(false);
  const [requestingSent, setRequestingSent] = useState(false);
  
  const brand = order.brandSnapshot;
  
  if (!brand) {
    return null; // No brand selected for this order
  }

  const hasAssets = brandHasAssets(brand as any);
  const directoryUrl = brand.directory?.directoryUrl;
  const keyAssets = getKeyBrandAssets(brand as any);
  const brandBookUrl = brand.directory?.brandBookUrl;
  const brandBookInDirectory = brand.directory?.brandBookInDirectory;

  const handleCopyDirectoryUrl = async () => {
    if (directoryUrl) {
      const success = await copyToClipboard(directoryUrl);
      if (success) {
        setCopied(true);
        toast.success(language === 'pl' ? 'Link skopiowany' : 'Link copied');
        setTimeout(() => setCopied(false), 2000);
      } else {
        toast.error(language === 'pl' ? 'Nie udało się skopiować' : 'Failed to copy');
      }
    }
  };

  const handleRequestAssets = () => {
    if (requestingSent) return;
    
    const userType = viewMode === 'talent' ? 'TALENT' : 
                     viewMode === 'production_manager' ? 'PRODUCTION_MANAGER' : 
                     'ADMIN';

    const result = requestBrandAssetsFromClient({
      orderId: order.id,
      requesterId: currentUserId,
      requesterName: currentUserName,
      requesterType: userType,
      language,
    });

    if (result.success) {
      setRequestingSent(true);
      toast.success(
        language === 'pl' ? 'Prośba wysłana' : 'Request sent',
        {
          description: language === 'pl'
            ? 'Klient otrzymał prośbę o uzupełnienie Brand Directory.'
            : 'Client has been notified to provide Brand Directory.',
        }
      );
    } else {
      toast.error(
        language === 'pl' ? 'Błąd' : 'Error',
        {
          description: language === 'pl'
            ? 'Nie udało się wysłać prośby.'
            : 'Failed to send request.',
        }
      );
    }
  };

  // Missing assets - show blocker
  if (!hasAssets) {
    return (
      <Card className="p-6 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-red-900 mb-2">
              ⚠️ {language === 'pl' ? 'Brak Brand Directory' : 'Missing Brand Directory'}
            </h3>
            <p className="text-sm text-red-800 mb-4">
              {language === 'pl'
                ? 'Ten projekt nie ma dostępu do Brand Directory. Bez logo, zdjęć i brandbooka zespół nie może rozpocząć pracy.'
                : 'This project has no access to Brand Directory. Without logo, photos and brandbook, the team cannot start working.'}
            </p>
            
            {viewMode === 'client' && (
              <Button
                onClick={onNavigateToBrandProfile}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {language === 'pl' ? 'Dodaj Brand Directory teraz' : 'Add Brand Directory now'}
              </Button>
            )}
            
            {(viewMode === 'talent' || viewMode === 'production_manager') && (
              <Button
                onClick={handleRequestAssets}
                disabled={requestingSent}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                {requestingSent
                  ? (language === 'pl' ? 'Prośba wysłana ✓' : 'Request sent ✓')
                  : (language === 'pl' ? 'Poproś klienta o Brand Directory' : 'Request Brand Directory from client')}
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border-2 border-indigo-200">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
            <span className="text-2xl">🎨</span>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? 'Brand Assets' : 'Brand Assets'}
              </h3>
              <p className="text-sm text-gray-700">
                {brand.name}
              </p>
            </div>
            <Badge className="bg-green-600 text-white">
              ✓ {language === 'pl' ? 'Dostępne' : 'Available'}
            </Badge>
          </div>

          {/* Main Directory Link */}
          {directoryUrl && (
            <div className="mb-4 p-4 bg-white rounded-lg border-2 border-indigo-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-1">
                    🔗 {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Wszystkie assety w jednym miejscu'
                      : 'All assets in one place'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => window.open(directoryUrl, '_blank')}
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {language === 'pl' ? 'Otwórz' : 'Open'}
                  </Button>
                  <Button
                    onClick={handleCopyDirectoryUrl}
                    size="sm"
                    variant="outline"
                  >
                    {copied ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Brand Book */}
          {(brandBookUrl || brandBookInDirectory) && (
            <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📖</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {language === 'pl' ? 'Brand Book' : 'Brand Book'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {brandBookInDirectory
                        ? (language === 'pl' ? 'W Brand Directory' : 'In Brand Directory')
                        : (language === 'pl' ? 'Osobny link' : 'Separate link')}
                    </p>
                  </div>
                </div>
                {brandBookUrl && !brandBookInDirectory && (
                  <Button
                    onClick={() => window.open(brandBookUrl, '_blank')}
                    size="sm"
                    variant="outline"
                    className="border-purple-300 text-purple-700 hover:bg-purple-100"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {language === 'pl' ? 'Otwórz' : 'Open'}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Top 5 Key Assets */}
          {keyAssets.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-900 mb-2">
                {language === 'pl' ? 'Kluczowe assety:' : 'Key assets:'}
              </p>
              <div className="space-y-2">
                {keyAssets.map((asset) => {
                  const typeLabel = BRAND_ASSET_TYPE_LABELS[asset.type];
                  return (
                    <div
                      key={asset.id}
                      className="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <span className="text-base">{typeLabel.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {asset.name}
                        </p>
                        {asset.notes && (
                          <p className="text-xs text-gray-600 truncate">{asset.notes}</p>
                        )}
                      </div>
                      <Button
                        onClick={() => window.open(asset.url, '_blank')}
                        size="sm"
                        variant="outline"
                        className="flex-shrink-0"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Usage Guidelines Preview */}
          {brand.directory?.usageGuidelines && (
            <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-sm font-medium text-orange-900 mb-1">
                📋 {language === 'pl' ? 'Wytyczne użycia:' : 'Usage guidelines:'}
              </p>
              <p className="text-xs text-orange-800 line-clamp-3">
                {brand.directory.usageGuidelines}
              </p>
            </div>
          )}

          {/* View Full Brand Profile Link */}
          {onNavigateToBrandProfile && (
            <button
              onClick={onNavigateToBrandProfile}
              className="mt-4 w-full text-sm text-indigo-600 hover:text-indigo-800 underline text-center"
            >
              {language === 'pl' 
                ? '→ Zobacz pełny profil brandu i wszystkie assety'
                : '→ View full brand profile and all assets'}
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}