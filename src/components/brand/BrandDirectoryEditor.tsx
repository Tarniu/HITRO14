import { useState } from 'react';
import { Brand, BrandAsset, BrandAssetType, BrandDirectory, BRAND_ASSET_TYPE_LABELS, BRAND_DIRECTORY_TYPE_LABELS, isValidDirectoryUrl, detectDirectoryType } from '../../types/userProfile';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Plus, ExternalLink, Copy, Check, AlertCircle, Trash2, Edit2, Link as LinkIcon, FileText } from 'lucide-react';
import { toast } from 'sonner';

type BrandDirectoryEditorProps = {
  brand: Brand;
  onUpdate: (updatedBrand: Brand) => void;
  language?: 'pl' | 'en';
  currentUserId: string;
};

export function BrandDirectoryEditor({ brand, onUpdate, language = 'pl', currentUserId }: BrandDirectoryEditorProps) {
  const [directoryUrl, setDirectoryUrl] = useState(brand.directory?.directoryUrl || '');
  const [brandBookUrl, setBrandBookUrl] = useState(brand.directory?.brandBookUrl || '');
  const [brandBookInDirectory, setBrandBookInDirectory] = useState(brand.directory?.brandBookInDirectory || false);
  const [usageGuidelines, setUsageGuidelines] = useState(brand.directory?.usageGuidelines || '');
  const [assets, setAssets] = useState<BrandAsset[]>(brand.directory?.assets || []);
  
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Validate directory URL
  const urlIsValid = directoryUrl === '' || isValidDirectoryUrl(directoryUrl);
  const directoryType = detectDirectoryType(directoryUrl);
  const directoryTypeInfo = BRAND_DIRECTORY_TYPE_LABELS[directoryType || 'other'];

  const handleSave = () => {
    // Validation: must have either directoryUrl OR at least 1 asset
    if (!directoryUrl && assets.length === 0) {
      toast.error(
        language === 'pl' 
          ? 'Brand Directory wymagany' 
          : 'Brand Directory required',
        {
          description: language === 'pl'
            ? 'Musisz podać link do Brand Directory LUB dodać przynajmniej jeden asset.'
            : 'You must provide a Brand Directory link OR add at least one asset.',
        }
      );
      return;
    }

    // Validate URL format if provided
    if (directoryUrl && !isValidDirectoryUrl(directoryUrl)) {
      toast.error(
        language === 'pl' ? 'Nieprawidłowy URL' : 'Invalid URL',
        {
          description: language === 'pl'
            ? 'Link do Brand Directory musi być prawidłowym adresem URL (zaczynać się od http:// lub https://).'
            : 'Brand Directory link must be a valid URL (starting with http:// or https://).',
        }
      );
      return;
    }

    const updatedDirectory: BrandDirectory = {
      directoryUrl: directoryUrl || undefined,
      directoryType: directoryUrl ? detectDirectoryType(directoryUrl) : undefined,
      brandBookUrl: brandBookInDirectory ? undefined : (brandBookUrl || undefined),
      brandBookInDirectory,
      assets,
      usageGuidelines: usageGuidelines || undefined,
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedBy: currentUserId,
    };

    const updatedBrand: Brand = {
      ...brand,
      directory: updatedDirectory,
    };

    onUpdate(updatedBrand);
    
    toast.success(
      language === 'pl' ? 'Brand Directory zapisany' : 'Brand Directory saved',
      {
        description: language === 'pl'
          ? 'Zmiany zostały zapisane pomyślnie.'
          : 'Changes have been saved successfully.',
      }
    );
  };

  const handleCopyDirectoryUrl = () => {
    if (directoryUrl) {
      navigator.clipboard.writeText(directoryUrl);
      setCopied(true);
      toast.success(language === 'pl' ? 'Link skopiowany' : 'Link copied');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddAsset = (asset: BrandAsset) => {
    setAssets([...assets, asset]);
    setShowAddAsset(false);
    toast.success(
      language === 'pl' ? 'Asset dodany' : 'Asset added',
      { description: asset.name }
    );
  };

  const handleUpdateAsset = (assetId: string, updatedAsset: BrandAsset) => {
    setAssets(assets.map(a => a.id === assetId ? updatedAsset : a));
    setEditingAssetId(null);
    toast.success(language === 'pl' ? 'Asset zaktualizowany' : 'Asset updated');
  };

  const handleDeleteAsset = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (confirm(language === 'pl' 
      ? `Czy na pewno chcesz usunąć "${asset?.name}"?`
      : `Are you sure you want to delete "${asset?.name}"?`
    )) {
      setAssets(assets.filter(a => a.id !== assetId));
      toast.success(language === 'pl' ? 'Asset usunięty' : 'Asset deleted');
    }
  };

  return (
    <div className="space-y-6">
      {/* Directory URL Section */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 border-2 border-indigo-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
            <LinkIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
            </h3>
            <p className="text-sm text-gray-600">
              {language === 'pl'
                ? 'Link do folderu z logo, zdjęciami, brandbookiem, fontami i grafikami'
                : 'Link to folder with logo, photos, brandbook, fonts and graphics'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Link do Brand Directory' : 'Brand Directory Link'}
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={directoryUrl}
                onChange={(e) => setDirectoryUrl(e.target.value)}
                placeholder={language === 'pl' 
                  ? 'https://drive.google.com/... lub https://notion.so/...'
                  : 'https://drive.google.com/... or https://notion.so/...'}
                className={`flex-1 px-4 py-2 border rounded-lg ${
                  !urlIsValid ? 'border-red-300 bg-red-50' : 'border-gray-300'
                } focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
              />
              {directoryUrl && urlIsValid && (
                <>
                  <Button
                    onClick={() => window.open(directoryUrl, '_blank')}
                    variant="outline"
                    className="flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={handleCopyDirectoryUrl}
                    variant="outline"
                    className="flex-shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </>
              )}
            </div>
            
            {/* URL Validation Feedback */}
            {directoryUrl && !urlIsValid && (
              <div className="mt-2 flex items-center gap-2 text-sm text-red-700">
                <AlertCircle className="w-4 h-4" />
                {language === 'pl' 
                  ? 'Link musi zaczynać się od http:// lub https://'
                  : 'Link must start with http:// or https://'}
              </div>
            )}
            
            {/* Directory Type Detection */}
            {directoryUrl && urlIsValid && (
              <div className="mt-2 flex items-center gap-2">
                <Badge className="bg-indigo-100 text-indigo-800">
                  {directoryTypeInfo.icon} {directoryTypeInfo.name}
                </Badge>
                <span className="text-xs text-gray-600">
                  {language === 'pl' ? 'Wykryto automatycznie' : 'Auto-detected'}
                </span>
              </div>
            )}
          </div>

          <p className="text-sm text-gray-600 bg-white rounded-lg p-3 border border-gray-200">
            💡 {language === 'pl' 
              ? 'Wspieramy: Google Drive, Notion, Dropbox, OneDrive, Frame.io i inne platformy.'
              : 'We support: Google Drive, Notion, Dropbox, OneDrive, Frame.io and other platforms.'}
          </p>
        </div>
      </Card>

      {/* Brand Book Section */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-bold text-gray-900">
            {language === 'pl' ? 'Brand Book' : 'Brand Book'}
          </h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="brandBookInDirectory"
              checked={brandBookInDirectory}
              onChange={(e) => setBrandBookInDirectory(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <label htmlFor="brandBookInDirectory" className="text-sm text-gray-700">
              {language === 'pl'
                ? 'Brand book znajduje się w Brand Directory'
                : 'Brand book is in Brand Directory'}
            </label>
          </div>

          {!brandBookInDirectory && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Link do Brand Book' : 'Brand Book Link'}
              </label>
              <input
                type="url"
                value={brandBookUrl}
                onChange={(e) => setBrandBookUrl(e.target.value)}
                placeholder={language === 'pl' ? 'https://...' : 'https://...'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          )}

          {brandBookInDirectory && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-sm text-purple-900">
              ✓ {language === 'pl'
                ? 'Brand book będzie wzięty z głównego Brand Directory.'
                : 'Brand book will be taken from main Brand Directory.'}
            </div>
          )}
        </div>
      </Card>

      {/* Individual Assets Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-green-600" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? 'Pojedyncze assety' : 'Individual Assets'}
                <span className="ml-2 text-sm text-gray-500">
                  ({language === 'pl' ? 'opcjonalnie' : 'optional'})
                </span>
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'pl'
                  ? 'Dodaj linki do pojedynczych plików (logo, fonty, itp.)'
                  : 'Add links to individual files (logo, fonts, etc.)'}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setShowAddAsset(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {language === 'pl' ? 'Dodaj asset' : 'Add asset'}
          </Button>
        </div>

        {/* Assets List */}
        {assets.length > 0 ? (
          <div className="space-y-2">
            {assets.map((asset) => (
              <AssetListItem
                key={asset.id}
                asset={asset}
                language={language}
                onEdit={() => setEditingAssetId(asset.id)}
                onDelete={() => handleDeleteAsset(asset.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {language === 'pl'
              ? 'Brak dodanych assetów. Możesz dodać je opcjonalnie.'
              : 'No assets added. You can optionally add them.'}
          </div>
        )}
      </Card>

      {/* Usage Guidelines Section */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-5 h-5 text-orange-600" />
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {language === 'pl' ? 'Wytyczne użycia' : 'Usage Guidelines'}
            </h3>
            <p className="text-sm text-gray-600">
              {language === 'pl'
                ? 'Krótkie zasady: tone, zabronione rzeczy, dos & donts'
                : 'Brief guidelines: tone, forbidden things, dos & donts'}
            </p>
          </div>
        </div>

        <textarea
          value={usageGuidelines}
          onChange={(e) => setUsageGuidelines(e.target.value)}
          placeholder={language === 'pl'
            ? 'Np.: \n- Zawsze używaj koloru głównego #FF0000\n- Nigdy nie używaj logo na kolorowym tle\n- Ton komunikacji: profesjonalny i przyjazny'
            : 'E.g.:\n- Always use primary color #FF0000\n- Never use logo on colored background\n- Communication tone: professional and friendly'}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
          rows={6}
        />
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button
          onClick={handleSave}
          className="bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <Check className="w-4 h-4 mr-2" />
          {language === 'pl' ? 'Zapisz Brand Directory' : 'Save Brand Directory'}
        </Button>
      </div>

      {/* Add/Edit Asset Modal */}
      {(showAddAsset || editingAssetId) && (
        <AssetEditorModal
          asset={editingAssetId ? assets.find(a => a.id === editingAssetId) : undefined}
          language={language}
          currentUserId={currentUserId}
          onSave={(asset) => {
            if (editingAssetId) {
              handleUpdateAsset(editingAssetId, asset);
            } else {
              handleAddAsset(asset);
            }
          }}
          onCancel={() => {
            setShowAddAsset(false);
            setEditingAssetId(null);
          }}
        />
      )}
    </div>
  );
}

// Asset List Item Component
function AssetListItem({ 
  asset, 
  language, 
  onEdit, 
  onDelete 
}: { 
  asset: BrandAsset; 
  language: 'pl' | 'en';
  onEdit: () => void;
  onDelete: () => void;
}) {
  const typeLabel = BRAND_ASSET_TYPE_LABELS[asset.type];
  
  return (
    <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow">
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

      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          onClick={() => window.open(asset.url, '_blank')}
          variant="outline"
          size="sm"
        >
          <ExternalLink className="w-4 h-4" />
        </Button>
        <Button
          onClick={onEdit}
          variant="outline"
          size="sm"
        >
          <Edit2 className="w-4 h-4" />
        </Button>
        <Button
          onClick={onDelete}
          variant="outline"
          size="sm"
          className="text-red-600 hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

// Asset Editor Modal Component
function AssetEditorModal({
  asset,
  language,
  currentUserId,
  onSave,
  onCancel,
}: {
  asset?: BrandAsset;
  language: 'pl' | 'en';
  currentUserId: string;
  onSave: (asset: BrandAsset) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(asset?.name || '');
  const [type, setType] = useState<BrandAssetType>(asset?.type || 'other');
  const [url, setUrl] = useState(asset?.url || '');
  const [notes, setNotes] = useState(asset?.notes || '');
  const [tags, setTags] = useState<string[]>(asset?.tags || []);
  const [tagInput, setTagInput] = useState('');

  const handleSave = () => {
    if (!name.trim() || !url.trim()) {
      toast.error(
        language === 'pl' ? 'Wypełnij wymagane pola' : 'Fill required fields',
        {
          description: language === 'pl'
            ? 'Nazwa i URL są wymagane.'
            : 'Name and URL are required.',
        }
      );
      return;
    }

    if (!isValidDirectoryUrl(url)) {
      toast.error(
        language === 'pl' ? 'Nieprawidłowy URL' : 'Invalid URL',
        {
          description: language === 'pl'
            ? 'URL musi być prawidłowym adresem (http:// lub https://).'
            : 'URL must be a valid address (http:// or https://).',
        }
      );
      return;
    }

    const newAsset: BrandAsset = {
      id: asset?.id || `asset-${Date.now()}`,
      name: name.trim(),
      type,
      url: url.trim(),
      notes: notes.trim() || undefined,
      tags: tags.length > 0 ? tags : undefined,
      addedBy: asset?.addedBy || currentUserId,
      createdAt: asset?.createdAt || new Date().toISOString(),
      updatedAt: asset ? new Date().toISOString() : undefined,
    };

    onSave(newAsset);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {asset 
              ? (language === 'pl' ? 'Edytuj asset' : 'Edit asset')
              : (language === 'pl' ? 'Dodaj asset' : 'Add asset')}
          </h2>
        </div>

        <div className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Nazwa' : 'Name'} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'pl' ? 'Np. "Logo główne"' : 'E.g. "Main logo"'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Typ' : 'Type'} *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as BrandAssetType)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {(Object.keys(BRAND_ASSET_TYPE_LABELS) as BrandAssetType[]).map((assetType) => {
                const label = BRAND_ASSET_TYPE_LABELS[assetType];
                return (
                  <option key={assetType} value={assetType}>
                    {label.icon} {language === 'pl' ? label.pl : label.en}
                  </option>
                );
              })}
            </select>
          </div>

          {/* URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Notatka (jak używać)' : 'Notes (how to use)'}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'pl' 
                ? 'Np. "Używaj tylko na białym tle"'
                : 'E.g. "Use only on white background"'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Tagi' : 'Tags'}
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder={language === 'pl' ? 'Dodaj tag...' : 'Add tag...'}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <Button onClick={handleAddTag} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="bg-blue-50 text-blue-700 cursor-pointer hover:bg-blue-100"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <Button onClick={onCancel} variant="outline">
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
            {asset 
              ? (language === 'pl' ? 'Zapisz zmiany' : 'Save changes')
              : (language === 'pl' ? 'Dodaj asset' : 'Add asset')}
          </Button>
        </div>
      </div>
    </div>
  );
}
