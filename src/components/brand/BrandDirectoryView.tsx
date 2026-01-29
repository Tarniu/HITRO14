import { useState } from 'react';
import { Brand, BRAND_ASSET_TYPE_LABELS, BRAND_DIRECTORY_TYPE_LABELS, getKeyBrandAssets, brandHasAssets } from '../../types/userProfile';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ExternalLink, Copy, Check, Search, FileText, AlertCircle, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';

type BrandDirectoryViewProps = {
  brand: Brand;
  language?: 'pl' | 'en';
  showAllAssets?: boolean; // If true, show all assets instead of just key assets
  onRequestAssets?: () => void; // Callback when user requests assets (if missing)
};

export function BrandDirectoryView({ 
  brand, 
  language = 'pl', 
  showAllAssets = false,
  onRequestAssets 
}: BrandDirectoryViewProps) {
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const hasDirectory = brandHasAssets(brand);
  const directoryUrl = brand.directory?.directoryUrl;
  const directoryType = brand.directory?.directoryType;
  const directoryTypeInfo = directoryType ? BRAND_DIRECTORY_TYPE_LABELS[directoryType] : null;
  const assets = brand.directory?.assets || [];
  const keyAssets = getKeyBrandAssets(brand);
  
  // Filter assets by search query
  const filteredAssets = assets.filter(asset => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      asset.name.toLowerCase().includes(query) ||
      asset.notes?.toLowerCase().includes(query) ||
      asset.tags?.some(tag => tag.toLowerCase().includes(query))
    );
  });

  const displayAssets = showAllAssets ? filteredAssets : keyAssets;

  const handleCopyDirectoryUrl = () => {
    if (directoryUrl) {
      navigator.clipboard.writeText(directoryUrl);
      setCopied(true);
      toast.success(language === 'pl' ? 'Link skopiowany' : 'Link copied');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // No directory/assets - show call to action
  if (!hasDirectory) {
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
              {language === 'pl' ? '⚠️ Brak Brand Directory' : '⚠️ Missing Brand Directory'}
            </h3>
            <p className="text-sm text-red-800 mb-4">
              {language === 'pl'
                ? 'Ten brand nie ma skonfigurowanego Brand Directory. Bez dostępu do logo, zdjęć i brandb ooka nie możemy rozpocząć pracy nad projektem.'
                : 'This brand has no Brand Directory configured. Without access to logo, photos and brandbook, we cannot start working on the project.'}
            </p>
            {onRequestAssets && (
              <Button
                onClick={onRequestAssets}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {language === 'pl' ? 'Poproś klienta o Brand Directory' : 'Request Brand Directory from client'}
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Directory Link */}
      {directoryUrl && (
        <Card className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 border-2 border-indigo-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center">
                <LinkIcon className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-bold text-gray-900">
                  {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
                </h3>
                {directoryTypeInfo && (
                  <Badge className="bg-indigo-100 text-indigo-800">
                    {directoryTypeInfo.icon} {directoryTypeInfo.name}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-700 mb-3">
                {language === 'pl'
                  ? 'Wszystkie assety marki w jednym miejscu - logo, zdjęcia, fonty, brandbook i więcej.'
                  : 'All brand assets in one place - logo, photos, fonts, brandbook and more.'}
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => window.open(directoryUrl, '_blank')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  {language === 'pl' ? 'Otwórz directory' : 'Open directory'}
                </Button>
                <Button
                  onClick={handleCopyDirectoryUrl}
                  variant="outline"
                >
                  {copied ? <Check className="w-4 h-4 mr-2 text-green-600" /> : <Copy className="w-4 h-4 mr-2" />}
                  {language === 'pl' ? 'Kopiuj link' : 'Copy link'}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Brand Book */}
      {(brand.directory?.brandBookUrl || brand.directory?.brandBookInDirectory) && (
        <Card className="p-5 bg-purple-50 border-2 border-purple-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-purple-600" />
              <div>
                <p className="font-medium text-gray-900">
                  {language === 'pl' ? 'Brand Book' : 'Brand Book'}
                </p>
                <p className="text-sm text-gray-600">
                  {brand.directory.brandBookInDirectory
                    ? (language === 'pl' ? 'Dostępny w Brand Directory' : 'Available in Brand Directory')
                    : (language === 'pl' ? 'Dostępny jako osobny link' : 'Available as separate link')}
                </p>
              </div>
            </div>
            {brand.directory.brandBookUrl && !brand.directory.brandBookInDirectory && (
              <Button
                onClick={() => window.open(brand.directory.brandBookUrl, '_blank')}
                variant="outline"
                className="border-purple-300 text-purple-700 hover:bg-purple-100"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Otwórz' : 'Open'}
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Usage Guidelines */}
      {brand.directory?.usageGuidelines && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <FileText className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-bold text-gray-900">
              {language === 'pl' ? 'Wytyczne użycia' : 'Usage Guidelines'}
            </h3>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
              {brand.directory.usageGuidelines}
            </pre>
          </div>
        </Card>
      )}

      {/* Key Assets / All Assets */}
      {assets.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-bold text-gray-900">
                {showAllAssets 
                  ? (language === 'pl' ? `Wszystkie assety (${assets.length})` : `All assets (${assets.length})`)
                  : (language === 'pl' ? 'Kluczowe assety' : 'Key assets')}
              </h3>
            </div>
            {showAllAssets && assets.length > 3 && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'pl' ? 'Szukaj...' : 'Search...'}
                  className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {!showAllAssets && keyAssets.length < assets.length && (
            <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
              💡 {language === 'pl'
                ? `Pokazuję ${keyAssets.length} najważniejszych assetów. Wszystkich jest ${assets.length}.`
                : `Showing ${keyAssets.length} most important assets. There are ${assets.length} in total.`}
            </div>
          )}

          <div className="space-y-2">
            {displayAssets.map((asset) => {
              const typeLabel = BRAND_ASSET_TYPE_LABELS[asset.type];
              return (
                <div
                  key={asset.id}
                  className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-lg">{typeLabel.icon}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate">{asset.name}</p>
                      <Badge variant="outline" className="flex-shrink-0">
                        {language === 'pl' ? typeLabel.pl : typeLabel.en}
                      </Badge>
                    </div>
                    {asset.notes && (
                      <p className="text-sm text-gray-600 truncate">{asset.notes}</p>
                    )}
                    {asset.tags && asset.tags.length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {asset.tags.map((tag, idx) => (
                          <span key={idx} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => window.open(asset.url, '_blank')}
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4 mr-1" />
                    {language === 'pl' ? 'Otwórz' : 'Open'}
                  </Button>
                </div>
              );
            })}
          </div>

          {showAllAssets && filteredAssets.length === 0 && searchQuery && (
            <div className="text-center py-8 text-gray-500">
              {language === 'pl' 
                ? 'Nie znaleziono assetów pasujących do wyszukiwania.'
                : 'No assets found matching your search.'}
            </div>
          )}
        </Card>
      )}

      {/* Last Updated Info */}
      {brand.directory?.lastUpdatedAt && (
        <div className="text-sm text-gray-600 text-center">
          {language === 'pl' ? 'Ostatnia aktualizacja:' : 'Last updated:'}{' '}
          {new Date(brand.directory.lastUpdatedAt).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
        </div>
      )}
    </div>
  );
}
