import { X, Building2, Globe, CheckCircle, XCircle, Tag, Edit2 } from 'lucide-react';
import { Brand } from '../../types/userProfile';
import { useI18n } from '../../contexts/I18nContext';
import { BrandDirectoryView } from '../brand/BrandDirectoryView';
import { useState } from 'react';
import { BrandDirectoryEditor } from '../brand/BrandDirectoryEditor';

type ViewBrandModalProps = {
  brand: Brand;
  onClose: () => void;
  language?: 'pl' | 'en';
  canEdit?: boolean; // If true, show edit button for Brand Directory
  currentUserId?: string;
  onBrandUpdate?: (updatedBrand: Brand) => void;
};

export function ViewBrandModal({ 
  brand, 
  onClose, 
  language: propLanguage,
  canEdit = false,
  currentUserId = '',
  onBrandUpdate 
}: ViewBrandModalProps) {
  const { language: contextLanguage } = useI18n();
  const language = propLanguage || contextLanguage;
  
  const [isEditingDirectory, setIsEditingDirectory] = useState(false);
  const [activeTab, setActiveTab] = useState<'voice' | 'directory'>('voice');

  const handleDirectoryUpdate = (updatedBrand: Brand) => {
    setIsEditingDirectory(false);
    if (onBrandUpdate) {
      onBrandUpdate(updatedBrand);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            {brand.logo ? (
              <img src={brand.logo} alt={brand.name} className="w-16 h-16 rounded-lg object-cover" />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-8 h-8 text-white" />
              </div>
            )}
            <div>
              <h2 className="text-2xl text-gray-900">{brand.name}</h2>
              {brand.description && <p className="text-sm text-gray-600">{brand.description}</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-6 px-6">
            <button
              onClick={() => setActiveTab('voice')}
              className={`py-3 border-b-2 transition-colors ${
                activeTab === 'voice'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Brand Voice' : 'Brand Voice'}
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`py-3 border-b-2 transition-colors ${
                activeTab === 'directory'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {language === 'pl' ? 'Brand Directory' : 'Brand Directory'}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'voice' && (
            <div className="space-y-6">
              {/* Basic Info */}
              {brand.website && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Website:</p>
                  <a href={brand.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {brand.website}
                  </a>
                </div>
              )}

              {brand.description && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Opis:' : 'Description:'}</p>
                  <p className="text-gray-900">{brand.description}</p>
                </div>
              )}

              <div className="border-t border-gray-200 my-6"></div>

              <h3 className="text-lg text-gray-900 mb-4">Brand Voice</h3>

              {/* Tagline */}
              {brand.tagline && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                  <p className="text-sm text-indigo-700 mb-2">{language === 'pl' ? 'Tagline:' : 'Tagline:'}</p>
                  <p className="text-gray-900 italic">&quot;{brand.tagline}&quot;</p>
                </div>
              )}

              {/* Brand Voice Tone */}
              {brand.brandVoice?.tone && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Ton marki:' : 'Brand Tone:'}</p>
                  <p className="text-gray-900">{brand.brandVoice.tone}</p>
                </div>
              )}

              {/* Target Audience */}
              {brand.targetAudience && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">{language === 'pl' ? 'Grupa docelowa:' : 'Target audience:'}</p>
                  <p className="text-gray-900">{brand.targetAudience}</p>
                </div>
              )}

              {/* Core Values */}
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

              {/* Brand Colors */}
              {brand.brandColors && brand.brandColors.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">{language === 'pl' ? 'Kolory marki:' : 'Brand colors:'}</p>
                  <div className="flex gap-2">
                    {brand.brandColors.map((color, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <div
                          className="w-12 h-12 rounded-lg border-2 border-gray-300"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-xs text-gray-600">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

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
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        <Edit2 className="w-4 h-4 inline mr-2" />
                        {language === 'pl' ? 'Edytuj' : 'Edit'}
                      </button>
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
        </div>
      </div>
    </div>
  );
}