import { useState } from 'react';
import { X, Edit2, Trash2, ExternalLink, FileText, Folder, Building2, AlertCircle, CheckCircle, Copy, TrendingUp } from 'lucide-react';
import { Brand, getBrandCompletenessScore, getBrandbookStatus } from '../../types/userProfile';
import { useI18n } from '../../contexts/I18nContext';
import { BrandDirectoryView } from '../brand/BrandDirectoryView';
import { BrandDirectoryEditor } from '../brand/BrandDirectoryEditor';
import { BrandVoiceEditor } from '../brand/BrandVoiceEditor';
import { toast } from 'sonner';
import { copyToClipboard } from '../../utils/clipboardHelper';

type BrandDetailsModalProps = {
  brand: Brand;
  onClose: () => void;
  canEdit?: boolean;
  currentUserId?: string;
  onBrandUpdate?: (updatedBrand: Brand) => void;
  onDelete?: (brandId: string) => void;
};

type TabType = 'overview' | 'voice' | 'assets' | 'directory' | 'brandbook' | 'settings';

export function BrandDetailsModal({ 
  brand, 
  onClose, 
  canEdit = false,
  currentUserId = '',
  onBrandUpdate,
  onDelete
}: BrandDetailsModalProps) {
  const { language } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isEditingDirectory, setIsEditingDirectory] = useState(false);
  const [isEditingBrandbook, setIsEditingBrandbook] = useState(false);
  const [isEditingVoice, setIsEditingVoice] = useState(false);
  
  // Local state for brandbook editing
  const [brandBookUrl, setBrandBookUrl] = useState(brand.directory?.brandBookUrl || '');
  const [brandBookInDirectory, setBrandBookInDirectory] = useState(brand.directory?.brandBookInDirectory || false);
  
  // Local state for brand voice editing
  const [voiceTone, setVoiceTone] = useState<string>(brand.brandVoice?.tone || '');
  const [voiceKeywords, setVoiceKeywords] = useState<string[]>(brand.brandVoice?.keywords || []);
  const [newKeyword, setNewKeyword] = useState('');
  const [tagline, setTagline] = useState(brand.tagline || '');
  const [targetAudience, setTargetAudience] = useState(brand.targetAudience || '');
  const [coreValues, setCoreValues] = useState<string[]>(brand.coreValues || []);
  const [newCoreValue, setNewCoreValue] = useState('');
  const [brandColors, setBrandColors] = useState<string[]>(brand.brandColors || []);
  const [newColor, setNewColor] = useState('#000000');
  
  const brandbookStatus = getBrandbookStatus(brand);
  const completenessScore = getBrandCompletenessScore(brand);
  
  // Determine if Brandbook tab should be visible
  const showBrandbookTab = brandbookStatus === 'AVAILABLE_SEPARATE' || brandbookStatus === 'MISSING';

  const handleDirectoryUpdate = (updatedBrand: Brand) => {
    setIsEditingDirectory(false);
    if (onBrandUpdate) {
      onBrandUpdate(updatedBrand);
    }
  };

  const handleSaveBrandbook = () => {
    if (!brand.directory) {
      brand.directory = {};
    }
    
    // Validation
    if (brandBookInDirectory && !brand.directory.directoryUrl) {
      toast.error(
        language === 'pl' 
          ? 'Najpierw dodaj Brand Directory URL' 
          : 'Add Brand Directory URL first'
      );
      return;
    }
    
    brand.directory.brandBookUrl = brandBookUrl || undefined;
    brand.directory.brandBookInDirectory = brandBookInDirectory;
    brand.directory.lastUpdatedAt = new Date().toISOString();
    brand.directory.lastUpdatedBy = currentUserId;
    
    setIsEditingBrandbook(false);
    
    if (onBrandUpdate) {
      onBrandUpdate(brand);
    }
    
    toast.success(
      language === 'pl' 
        ? 'Brandbook zaktualizowany' 
        : 'Brandbook updated'
    );
  };

  const handleSaveBrandVoice = () => {
    if (!brand.brandVoice) {
      brand.brandVoice = {};
    }
    
    brand.brandVoice.tone = voiceTone || undefined;
    brand.brandVoice.keywords = voiceKeywords.length > 0 ? voiceKeywords : undefined;
    brand.tagline = tagline || undefined;
    brand.targetAudience = targetAudience || undefined;
    brand.coreValues = coreValues.length > 0 ? coreValues : undefined;
    brand.brandColors = brandColors.length > 0 ? brandColors : undefined;
    
    setIsEditingVoice(false);
    
    if (onBrandUpdate) {
      onBrandUpdate(brand);
    }
    
    toast.success(
      language === 'pl' 
        ? 'Brand Voice zaktualizowany' 
        : 'Brand Voice updated'
    );
  };

  const getCompletenessColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 50) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getCompletenessLabel = (score: number) => {
    if (score >= 80) return language === 'pl' ? 'Kompletny' : 'Complete';
    if (score >= 50) return language === 'pl' ? 'Częściowy' : 'Partial';
    return language === 'pl' ? 'Wymaga uzupełnienia' : 'Needs completion';
  };

  const handleCopyToClipboard = async (text: string, label: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      toast.success(
        language === 'pl' 
          ? `${label} skopiowano` 
          : `${label} copied`
      );
    } else {
      toast.error(
        language === 'pl'
          ? 'Nie udało się skopiować'
          : 'Failed to copy'
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-4 flex-1">
            {brand.logo ? (
              <img src={brand.logo} alt={brand.name} className="w-16 h-16 rounded-lg object-cover" />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-8 h-8 text-white" />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl text-gray-900">{brand.name}</h2>
                {/* Completeness Badge */}
                <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getCompletenessColor(completenessScore)}`}>
                  <TrendingUp className="w-3 h-3" />
                  {completenessScore}% - {getCompletenessLabel(completenessScore)}
                </div>
              </div>
              {brand.description && <p className="text-sm text-gray-600 mt-1">{brand.description}</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 ml-4">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-6 px-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Przegląd' : 'Overview'}
            </button>
            <button
              onClick={() => setActiveTab('voice')}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'voice'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Brand Voice' : 'Brand Voice'}
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'directory'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
            </button>
            {showBrandbookTab && (
              <button
                onClick={() => setActiveTab('brandbook')}
                className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'brandbook'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {language === 'pl' ? 'Brandbook' : 'Brandbook'}
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => setActiveTab('settings')}
                className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'settings'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {language === 'pl' ? 'Ustawienia' : 'Settings'}
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg text-gray-900 mb-4">
                  {language === 'pl' ? 'Podsumowanie marki' : 'Brand Summary'}
                </h3>
                
                {/* Brand Completeness */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">
                      {language === 'pl' ? 'Kompletność profilu' : 'Profile completeness'}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{completenessScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2 rounded-full transition-all"
                      style={{ width: `${completenessScore}%` }}
                    />
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
                    <div className={`w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center ${brand.brandVoice?.tone ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <FileText className={`w-5 h-5 ${brand.brandVoice?.tone ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <p className="text-sm text-gray-600">{language === 'pl' ? 'Brand Voice' : 'Brand Voice'}</p>
                    <p className="text-xs mt-1 text-gray-500">
                      {brand.brandVoice?.tone ? (
                        <span className="text-green-600">✓ {language === 'pl' ? 'Gotowe' : 'Ready'}</span>
                      ) : (
                        <span className="text-orange-600">{language === 'pl' ? 'Brak' : 'Missing'}</span>
                      )}
                    </p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
                    <div className={`w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center ${brand.directory?.directoryUrl ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <Folder className={`w-5 h-5 ${brand.directory?.directoryUrl ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <p className="text-sm text-gray-600">{language === 'pl' ? 'Directory' : 'Directory'}</p>
                    <p className="text-xs mt-1 text-gray-500">
                      {brand.directory?.directoryUrl ? (
                        <span className="text-green-600">✓ {language === 'pl' ? 'Dodany' : 'Added'}</span>
                      ) : (
                        <span className="text-orange-600">{language === 'pl' ? 'Brak' : 'Missing'}</span>
                      )}
                    </p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
                    <div className={`w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center ${brandbookStatus !== 'MISSING' ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <FileText className={`w-5 h-5 ${brandbookStatus !== 'MISSING' ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <p className="text-sm text-gray-600">{language === 'pl' ? 'Brandbook' : 'Brandbook'}</p>
                    <p className="text-xs mt-1 text-gray-500">
                      {brandbookStatus !== 'MISSING' ? (
                        <span className="text-green-600">✓ {language === 'pl' ? 'Dostępny' : 'Available'}</span>
                      ) : (
                        <span className="text-orange-600">{language === 'pl' ? 'Brak' : 'Missing'}</span>
                      )}
                    </p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
                    <div className="w-10 h-10 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="text-sm text-gray-600">{language === 'pl' ? 'Assety' : 'Assets'}</p>
                    <p className="text-xs mt-1 text-gray-500">
                      {brand.directory?.assets?.length || 0} {language === 'pl' ? 'plików' : 'files'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Missing Items Alert */}
              {completenessScore < 80 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-orange-900 mb-2">
                        {language === 'pl' ? 'Brakujące elementy' : 'Missing elements'}
                      </p>
                      <ul className="text-sm text-orange-700 space-y-1">
                        {!brand.brandVoice?.tone && (
                          <li>• {language === 'pl' ? 'Dodaj Brand Voice (ton komunikacji)' : 'Add Brand Voice (tone)'}</li>
                        )}
                        {!brand.directory?.directoryUrl && (
                          <li>• {language === 'pl' ? 'Dodaj Brand Directory (link do materiałów)' : 'Add Brand Directory (link to assets)'}</li>
                        )}
                        {brandbookStatus === 'MISSING' && (
                          <li>• {language === 'pl' ? 'Dodaj Brandbook (przewodnik marki)' : 'Add Brandbook (brand guidelines)'}</li>
                        )}
                        {!brand.logo && (
                          <li>• {language === 'pl' ? 'Dodaj logo marki' : 'Add brand logo'}</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Brand Voice Tab */}
          {activeTab === 'voice' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {language === 'pl' ? 'Brand Voice' : 'Brand Voice'}
                </h3>
                {canEdit && !isEditingVoice && (
                  <button
                    onClick={() => setIsEditingVoice(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    {language === 'pl' ? 'Edytuj' : 'Edit'}
                  </button>
                )}
              </div>

              {isEditingVoice ? (
                <BrandVoiceEditor
                  initialTone={brand.brandVoice?.tone || ''}
                  initialKeywords={brand.brandVoice?.keywords || []}
                  initialTagline={brand.tagline || ''}
                  initialTargetAudience={brand.targetAudience || ''}
                  initialCoreValues={brand.coreValues || []}
                  initialBrandColors={brand.brandColors || []}
                  language={language}
                  onSave={(data) => {
                    if (!brand.brandVoice) {
                      brand.brandVoice = {};
                    }
                    brand.brandVoice.tone = data.tone || undefined;
                    brand.brandVoice.keywords = data.keywords.length > 0 ? data.keywords : undefined;
                    brand.tagline = data.tagline || undefined;
                    brand.targetAudience = data.targetAudience || undefined;
                    brand.coreValues = data.coreValues.length > 0 ? data.coreValues : undefined;
                    brand.brandColors = data.brandColors.length > 0 ? data.brandColors : undefined;
                    
                    setIsEditingVoice(false);
                    
                    if (onBrandUpdate) {
                      onBrandUpdate(brand);
                    }
                    
                    toast.success(
                      language === 'pl' 
                        ? 'Brand Voice zaktualizowany' 
                        : 'Brand Voice updated'
                    );
                  }}
                  onCancel={() => setIsEditingVoice(false)}
                />
              ) : (
                <div>
                  {brand.tagline && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                      <p className="text-sm text-indigo-700 mb-2">{language === 'pl' ? 'Tagline:' : 'Tagline:'}</p>
                      <p className="text-gray-900 italic">&quot;{brand.tagline}&quot;</p>
                    </div>
                  )}

                  {brand.brandVoice?.tone && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Ton marki:' : 'Brand Tone:'}</p>
                      <p className="text-gray-900 capitalize">{brand.brandVoice.tone}</p>
                    </div>
                  )}

                  {brand.brandVoice?.keywords && brand.brandVoice.keywords.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">{language === 'pl' ? 'Słowa kluczowe:' : 'Keywords:'}</p>
                      <div className="flex flex-wrap gap-2">
                        {brand.brandVoice.keywords.map((keyword, i) => (
                          <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {brand.targetAudience && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Grupa docelowa:' : 'Target audience:'}</p>
                      <p className="text-gray-900">{brand.targetAudience}</p>
                    </div>
                  )}

                  {brand.coreValues && brand.coreValues.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">{language === 'pl' ? 'Wartości:' : 'Core values:'}</p>
                      <div className="flex flex-wrap gap-2">
                        {brand.coreValues.map((value, i) => (
                          <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                            {value}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {brand.brandColors && brand.brandColors.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">{language === 'pl' ? 'Kolory marki:' : 'Brand colors:'}</p>
                      <div className="flex gap-2">
                        {brand.brandColors.map((color, i) => (
                          <div key={i} className="flex flex-col items-center gap-1">
                            <div
                              className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:scale-110 transition-transform"
                              style={{ backgroundColor: color }}
                              onClick={() => handleCopyToClipboard(color, color)}
                            />
                            <span className="text-xs text-gray-600">{color}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Brand Directory Tab */}
          {activeTab === 'directory' && (
            <div>
              {isEditingDirectory && canEdit ? (
                <BrandDirectoryEditor
                  brand={brand}
                  onUpdate={handleDirectoryUpdate}
                  language={language}
                  currentUserId={currentUserId}
                />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900">
                      {language === 'pl' ? 'Brand Directory & Assets' : 'Brand Directory & Assets'}
                    </h3>
                    {canEdit && (
                      <button
                        onClick={() => setIsEditingDirectory(true)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                      >
                        <Edit2 className="w-4 h-4" />
                        {language === 'pl' ? 'Edytuj' : 'Edit'}
                      </button>
                    )}
                  </div>
                  
                  {/* Brandbook in Directory Status */}
                  {brandbookStatus === 'AVAILABLE_IN_DIRECTORY' && (
                    <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <p className="text-sm font-medium text-green-900">
                          {language === 'pl' 
                            ? 'Brandbook znajduje się w Brand Directory ✓' 
                            : 'Brandbook is in Brand Directory ✓'}
                        </p>
                      </div>
                      {brand.directory?.directoryUrl && (
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => window.open(brand.directory!.directoryUrl, '_blank')}
                            className="text-sm text-green-700 hover:text-green-900 flex items-center gap-1"
                          >
                            <ExternalLink className="w-4 h-4" />
                            {language === 'pl' ? 'Otwórz Brand Directory' : 'Open Brand Directory'}
                          </button>
                          <span className="text-gray-300">|</span>
                          <button
                            onClick={() => handleCopyToClipboard(brand.directory!.directoryUrl!, 'Link')}
                            className="text-sm text-green-700 hover:text-green-900 flex items-center gap-1"
                          >
                            <Copy className="w-4 h-4" />
                            {language === 'pl' ? 'Skopiuj link' : 'Copy link'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <BrandDirectoryView
                    brand={brand}
                    language={language}
                    showAllAssets={true}
                  />
                </>
              )}
            </div>
          )}

          {/* Brandbook Tab */}
          {activeTab === 'brandbook' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {language === 'pl' ? 'Brandbook' : 'Brandbook'}
                </h3>
                {canEdit && !isEditingBrandbook && (
                  <button
                    onClick={() => setIsEditingBrandbook(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    {language === 'pl' ? 'Edytuj' : 'Edit'}
                  </button>
                )}
              </div>

              {isEditingBrandbook ? (
                <div className="space-y-4">
                  {/* Brandbook URL Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'pl' ? 'Link do Brandbooka' : 'Brandbook URL'}
                    </label>
                    <input
                      type="url"
                      value={brandBookUrl}
                      onChange={(e) => setBrandBookUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  {/* Location Toggle */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-900 mb-3">
                      {language === 'pl' ? 'Lokalizacja Brandbooka' : 'Brandbook Location'}
                    </p>
                    
                    <label className="flex items-start gap-3 cursor-pointer mb-3">
                      <input
                        type="radio"
                        checked={!brandBookInDirectory}
                        onChange={() => setBrandBookInDirectory(false)}
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {language === 'pl' ? 'Brandbook jako osobny link' : 'Brandbook as separate link'}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          {language === 'pl' 
                            ? 'Link prowadzi bezpośrednio do dokumentu brandbooka' 
                            : 'Link points directly to brandbook document'}
                        </p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        checked={brandBookInDirectory}
                        onChange={() => setBrandBookInDirectory(true)}
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {language === 'pl' ? 'Brandbook znajduje się w Brand Directory' : 'Brandbook is in Brand Directory'}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          {language === 'pl' 
                            ? 'Brandbook jest w folderze Brand Directory (zostanie ukryta osobna zakładka)' 
                            : 'Brandbook is in Brand Directory folder (separate tab will be hidden)'}
                        </p>
                      </div>
                    </label>

                    {brandBookInDirectory && !brand.directory?.directoryUrl && (
                      <div className="mt-3 bg-orange-50 border border-orange-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-orange-900">
                              {language === 'pl' ? 'Brak Brand Directory' : 'Missing Brand Directory'}
                            </p>
                            <p className="text-xs text-orange-700 mt-1">
                              {language === 'pl' 
                                ? 'Najpierw dodaj link do Brand Directory w zakładce "Brand Directory"' 
                                : 'First add Brand Directory link in the "Brand Directory" tab'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleSaveBrandbook}
                      className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      {language === 'pl' ? 'Zapisz' : 'Save'}
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingBrandbook(false);
                        setBrandBookUrl(brand.directory?.brandBookUrl || '');
                        setBrandBookInDirectory(brand.directory?.brandBookInDirectory || false);
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      {language === 'pl' ? 'Anuluj' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  {brandbookStatus === 'MISSING' ? (
                    <div className="bg-orange-50 border-2 border-dashed border-orange-300 rounded-lg p-8 text-center">
                      <FileText className="w-12 h-12 text-orange-400 mx-auto mb-4" />
                      <p className="text-lg font-medium text-gray-900 mb-2">
                        {language === 'pl' ? 'Brak Brandbooka' : 'No Brandbook'}
                      </p>
                      <p className="text-sm text-gray-600 mb-4">
                        {language === 'pl' 
                          ? 'Bez tego zespół może nie trzymać spójnego voice\'u i stylu marki' 
                          : 'Without this, the team may not maintain consistent brand voice and style'}
                      </p>
                      {canEdit && (
                        <button
                          onClick={() => setIsEditingBrandbook(true)}
                          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          {language === 'pl' ? 'Dodaj Brandbook' : 'Add Brandbook'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <p className="text-sm font-medium text-green-900">
                            {language === 'pl' ? 'Brandbook dostępny' : 'Brandbook available'}
                          </p>
                        </div>
                        
                        {brand.directory?.brandBookUrl && (
                          <div className="mt-3">
                            <p className="text-sm text-gray-600 mb-2">
                              {language === 'pl' ? 'Link do Brandbooka:' : 'Brandbook URL:'}
                            </p>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={brand.directory.brandBookUrl}
                                readOnly
                                className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm"
                              />
                              <button
                                onClick={() => window.open(brand.directory!.brandBookUrl, '_blank')}
                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title={language === 'pl' ? 'Otwórz' : 'Open'}
                              >
                                <ExternalLink className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleCopyToClipboard(brand.directory!.brandBookUrl!, 'Link')}
                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title={language === 'pl' ? 'Kopiuj' : 'Copy'}
                              >
                                <Copy className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg text-gray-900 mb-4">
                  {language === 'pl' ? 'Ustawienia marki' : 'Brand Settings'}
                </h3>
                <p className="text-sm text-gray-600 mb-6">
                  {language === 'pl' 
                    ? 'Zarządzaj swoją marką. Możesz edytować wszystkie informacje w pozostałych zakładkach.' 
                    : 'Manage your brand. You can edit all information in other tabs.'}
                </p>
              </div>

              {/* Danger Zone */}
              {canEdit && onDelete && (
                <div className="border-2 border-red-200 rounded-lg p-6 bg-red-50">
                  <div className="flex items-start gap-3 mb-4">
                    <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-red-900 mb-2">
                        {language === 'pl' ? 'Strefa niebezpieczna' : 'Danger Zone'}
                      </h4>
                      <p className="text-sm text-red-700 mb-4">
                        {language === 'pl' 
                          ? 'Usunięcie marki jest nieodwracalne. Wszystkie dane związane z tą marką zostaną trwale usunięte, w tym Brand Voice, Directory oraz Brandbook.' 
                          : 'Deleting a brand is irreversible. All data related to this brand will be permanently deleted, including Brand Voice, Directory, and Brandbook.'}
                      </p>
                      
                      <div className="bg-white border border-red-300 rounded-lg p-4 mb-4">
                        <p className="text-sm font-medium text-gray-900 mb-2">
                          {language === 'pl' ? 'Co zostanie usunięte:' : 'What will be deleted:'}
                        </p>
                        <ul className="text-sm text-gray-700 space-y-1">
                          <li>• {language === 'pl' ? 'Wszystkie dane marki' : 'All brand data'}</li>
                          <li>• {language === 'pl' ? 'Brand Voice i strategia komunikacji' : 'Brand Voice and communication strategy'}</li>
                          <li>• {language === 'pl' ? 'Brand Directory i linki do assetów' : 'Brand Directory and asset links'}</li>
                          <li>• {language === 'pl' ? 'Brandbook' : 'Brandbook'}</li>
                          <li>• {language === 'pl' ? 'Historia aktualizacji' : 'Update history'}</li>
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          if (window.confirm(
                            language === 'pl'
                              ? `Czy na pewno chcesz usunąć markę "${brand.name}"? Ta akcja jest nieodwracalna.`
                              : `Are you sure you want to delete brand "${brand.name}"? This action cannot be undone.`
                          )) {
                            onDelete(brand.id);
                          }
                        }}
                        className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 font-medium"
                      >
                        <Trash2 className="w-5 h-5" />
                        {language === 'pl' ? 'Usuń markę na zawsze' : 'Delete brand permanently'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Information Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900 mb-1">
                      {language === 'pl' ? 'Wskazówka' : 'Tip'}
                    </p>
                    <p className="text-sm text-blue-700">
                      {language === 'pl' 
                        ? 'Zamiast usuwać markę, możesz zaktualizować jej informacje w innych zakładkach. Wszystkie zmiany są zapisywane automatycznie.' 
                        : 'Instead of deleting the brand, you can update its information in other tabs. All changes are saved automatically.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">
              {language === 'pl' ? 'Ostatnia aktualizacja:' : 'Last updated:'}{' '}
              {brand.directory?.lastUpdatedAt 
                ? new Date(brand.directory.lastUpdatedAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')
                : language === 'pl' ? 'Nigdy' : 'Never'}
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {language === 'pl' ? 'Zamknij' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}