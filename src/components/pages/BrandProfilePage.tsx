import { useState } from 'react';
import { Brand } from '../../types/userProfile';
import { BrandDirectoryView } from '../brand/BrandDirectoryView';
import { BrandDirectoryEditor } from '../brand/BrandDirectoryEditor';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { ArrowLeft, Edit2, Save, Building2, Globe, Tag } from 'lucide-react';
import { brandHasAssets, brandIsReadyForProduction } from '../../types/userProfile';

type BrandProfilePageProps = {
  brand: Brand;
  onBack: () => void;
  onBrandUpdate: (updatedBrand: Brand) => void;
  currentUserId: string;
  language?: 'pl' | 'en';
  canEdit?: boolean;
};

export function BrandProfilePage({
  brand,
  onBack,
  onBrandUpdate,
  currentUserId,
  language = 'pl',
  canEdit = false,
}: BrandProfilePageProps) {
  const [isEditingDirectory, setIsEditingDirectory] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'directory' | 'voice'>('overview');

  const hasAssets = brandHasAssets(brand);
  const isReady = brandIsReadyForProduction(brand);

  const handleDirectoryUpdate = (updatedBrand: Brand) => {
    setIsEditingDirectory(false);
    onBrandUpdate(updatedBrand);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            {language === 'pl' ? 'Wróć' : 'Back'}
          </button>

          <div className="flex items-center gap-6">
            {brand.logo ? (
              <img
                src={brand.logo}
                alt={brand.name}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-gray-200"
              />
            ) : (
              <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center">
                <Building2 className="w-12 h-12 text-white" />
              </div>
            )}

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{brand.name}</h1>
                {isReady ? (
                  <Badge className="bg-green-600 text-white">
                    ✓ {language === 'pl' ? 'Gotowy' : 'Ready'}
                  </Badge>
                ) : (
                  <Badge className="bg-red-600 text-white">
                    ⚠ {language === 'pl' ? 'Wymaga uzupełnienia' : 'Incomplete'}
                  </Badge>
                )}
              </div>
              {brand.description && (
                <p className="text-gray-600 mb-3">{brand.description}</p>
              )}
              {brand.tagline && (
                <p className="text-lg text-gray-800 italic">&quot;{brand.tagline}&quot;</p>
              )}
            </div>

            {brand.website && (
              <a
                href={brand.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
              >
                <Globe className="w-4 h-4" />
                {language === 'pl' ? 'Strona WWW' : 'Website'}
              </a>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-6 border-t border-gray-200 pt-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-4 border-b-2 transition-colors ${
                activeTab === 'overview'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Przegląd' : 'Overview'}
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`pb-4 border-b-2 transition-colors ${
                activeTab === 'directory'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
              {!hasAssets && <span className="ml-2 text-red-600">⚠</span>}
            </button>
            <button
              onClick={() => setActiveTab('voice')}
              className={`pb-4 border-b-2 transition-colors ${
                activeTab === 'voice'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Brand Voice' : 'Brand Voice'}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Brand Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Stats */}
              <Card className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {language === 'pl' ? 'Informacje' : 'Information'}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      {language === 'pl' ? 'Branża' : 'Industry'}
                    </p>
                    <p className="text-gray-900">{brand.industry || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      {language === 'pl' ? 'Ton marki' : 'Brand Tone'}
                    </p>
                    <p className="text-gray-900">{brand.brandVoice?.tone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      {language === 'pl' ? 'Grupa docelowa' : 'Target Audience'}
                    </p>
                    <p className="text-gray-900 line-clamp-2">{brand.targetAudience || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      {language === 'pl' ? 'Status Directory' : 'Directory Status'}
                    </p>
                    <Badge className={hasAssets ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {hasAssets 
                        ? (language === 'pl' ? '✓ Skonfigurowany' : '✓ Configured')
                        : (language === 'pl' ? '⚠ Brak' : '⚠ Missing')}
                    </Badge>
                  </div>
                </div>
              </Card>

              {/* Core Values */}
              {brand.coreValues && brand.coreValues.length > 0 && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    {language === 'pl' ? 'Wartości marki' : 'Core Values'}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {brand.coreValues.map((value, idx) => (
                      <Badge key={idx} className="bg-purple-100 text-purple-800">
                        <Tag className="w-3 h-3 mr-1" />
                        {value}
                      </Badge>
                    ))}
                  </div>
                </Card>
              )}

              {/* Brand Colors */}
              {brand.brandColors && brand.brandColors.length > 0 && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    {language === 'pl' ? 'Kolory marki' : 'Brand Colors'}
                  </h2>
                  <div className="flex gap-4">
                    {brand.brandColors.map((color, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2">
                        <div
                          className="w-20 h-20 rounded-xl border-2 border-gray-300 shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-sm text-gray-700 font-mono">{color}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Right Column - Quick Access */}
            <div className="space-y-6">
              {/* Brand Directory Quick Preview */}
              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
                </h3>
                {hasAssets ? (
                  <div className="space-y-3">
                    {brand.directory?.directoryUrl && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>📁</span>
                        <span>{language === 'pl' ? 'Link skonfigurowany' : 'Link configured'}</span>
                      </div>
                    )}
                    {brand.directory?.assets && brand.directory.assets.length > 0 && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>🎨</span>
                        <span>{brand.directory.assets.length} {language === 'pl' ? 'assetów' : 'assets'}</span>
                      </div>
                    )}
                    {brand.directory?.brandBookUrl && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span>📖</span>
                        <span>Brand Book</span>
                      </div>
                    )}
                    <Button
                      onClick={() => setActiveTab('directory')}
                      className="w-full mt-4"
                      variant="outline"
                    >
                      {language === 'pl' ? 'Zobacz wszystkie assety' : 'View all assets'}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-600 mb-4">
                      {language === 'pl'
                        ? 'Brak skonfigurowanego Brand Directory'
                        : 'No Brand Directory configured'}
                    </p>
                    {canEdit && (
                      <Button
                        onClick={() => {
                          setActiveTab('directory');
                          setIsEditingDirectory(true);
                        }}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {language === 'pl' ? 'Dodaj teraz' : 'Add now'}
                      </Button>
                    )}
                  </div>
                )}
              </Card>

              {/* Social Links */}
              {brand.links && Object.values(brand.links).some(link => link) && (
                <Card className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    {language === 'pl' ? 'Social Media' : 'Social Media'}
                  </h3>
                  <div className="space-y-2">
                    {brand.links.instagram && (
                      <a
                        href={brand.links.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm text-indigo-600 hover:underline"
                      >
                        Instagram
                      </a>
                    )}
                    {brand.links.facebook && (
                      <a
                        href={brand.links.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm text-indigo-600 hover:underline"
                      >
                        Facebook
                      </a>
                    )}
                    {brand.links.linkedin && (
                      <a
                        href={brand.links.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm text-indigo-600 hover:underline"
                      >
                        LinkedIn
                      </a>
                    )}
                    {brand.links.tiktok && (
                      <a
                        href={brand.links.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-sm text-indigo-600 hover:underline"
                      >
                        TikTok
                      </a>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Brand Directory Tab */}
        {activeTab === 'directory' && (
          <div className="max-w-4xl">
            {isEditingDirectory && canEdit ? (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {language === 'pl' ? 'Edytuj Brand Directory' : 'Edit Brand Directory'}
                  </h2>
                  <Button
                    onClick={() => setIsEditingDirectory(false)}
                    variant="outline"
                  >
                    {language === 'pl' ? 'Anuluj' : 'Cancel'}
                  </Button>
                </div>
                <BrandDirectoryEditor
                  brand={brand}
                  onUpdate={handleDirectoryUpdate}
                  language={language}
                  currentUserId={currentUserId}
                />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {language === 'pl' ? 'Brand Directory & Assets' : 'Brand Directory & Assets'}
                  </h2>
                  {canEdit && (
                    <Button
                      onClick={() => setIsEditingDirectory(true)}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      {language === 'pl' ? 'Edytuj' : 'Edit'}
                    </Button>
                  )}
                </div>
                <BrandDirectoryView
                  brand={brand}
                  language={language}
                  showAllAssets={true}
                />
              </>
            )}
          </div>
        )}

        {/* Brand Voice Tab */}
        {activeTab === 'voice' && (
          <div className="max-w-4xl space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {language === 'pl' ? 'Brand Voice' : 'Brand Voice'}
            </h2>

            {brand.tagline && (
              <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
                <p className="text-sm text-indigo-700 mb-2">
                  {language === 'pl' ? 'Tagline' : 'Tagline'}
                </p>
                <p className="text-xl text-gray-900 italic">&quot;{brand.tagline}&quot;</p>
              </Card>
            )}

            {brand.brandVoice?.tone && (
              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  {language === 'pl' ? 'Ton marki' : 'Brand Tone'}
                </h3>
                <p className="text-gray-800">{brand.brandVoice.tone}</p>
              </Card>
            )}

            {brand.targetAudience && (
              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  {language === 'pl' ? 'Grupa docelowa' : 'Target Audience'}
                </h3>
                <p className="text-gray-800">{brand.targetAudience}</p>
              </Card>
            )}

            {brand.directory?.usageGuidelines && (
              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  {language === 'pl' ? 'Wytyczne użycia' : 'Usage Guidelines'}
                </h3>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
                    {brand.directory.usageGuidelines}
                  </pre>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
