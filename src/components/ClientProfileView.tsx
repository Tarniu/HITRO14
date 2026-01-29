import { ClientProfile, ENGAGEMENT_LEVEL_LABELS } from '../types/userProfile';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  User,
  MapPin,
  Languages,
  Briefcase,
  Star,
  Globe,
  Edit,
  Plus,
  TrendingUp,
  Clock,
  Palette,
  DollarSign,
} from 'lucide-react';
import { motion } from 'motion/react';

type ClientProfileViewProps = {
  profile: ClientProfile;
  language?: 'pl' | 'en';
  isOwnProfile?: boolean;
  onEdit?: () => void;
  onAddBrand?: () => void;
  onEditBrand?: (brandId: string) => void;
};

export function ClientProfileView({
  profile,
  language = 'pl',
  isOwnProfile = false,
  onEdit,
  onAddBrand,
  onEditBrand,
}: ClientProfileViewProps) {
  const defaultBrand = profile.brands.find((b) => b.id === profile.defaultBrandId) || profile.brands[0];

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      basicInfo: { pl: 'Dane podstawowe', en: 'Basic Information' },
      myBrands: { pl: 'Moje marki', en: 'My Brands' },
      preferences: { pl: 'Preferencje i styl', en: 'Preferences & Style' },
      availability: { pl: 'Dostępność', en: 'Availability' },
      engagement: { pl: 'Poziom zaangażowania', en: 'Engagement Level' },
      statistics: { pl: 'Statystyki', en: 'Statistics' },
      edit: { pl: 'Edytuj profil', en: 'Edit Profile' },
      addBrand: { pl: 'Dodaj markę', en: 'Add Brand' },
      defaultBrand: { pl: 'Domyślna marka', en: 'Default Brand' },
      brandVoice: { pl: 'Ton komunikacji', en: 'Brand Voice' },
      industry: { pl: 'Branża', en: 'Industry' },
      totalOrders: { pl: 'Wszystkich zamówień', en: 'Total Orders' },
      activeOrders: { pl: 'Aktywnych', en: 'Active' },
      completedOrders: { pl: 'Ukończonych', en: 'Completed' },
      totalSpent: { pl: 'Łączne wydatki', en: 'Total Spent' },
      contentTypes: { pl: 'Preferowane typy', en: 'Preferred Types' },
      visualStyle: { pl: 'Styl wizualny', en: 'Visual Style' },
      qualityVsBudget: { pl: 'Jakość vs Budżet', en: 'Quality vs Budget' },
      budget: { pl: 'Budżet', en: 'Budget' },
      quality: { pl: 'Jakość', en: 'Quality' },
      phoneCallsAvailable: { pl: 'Dostępność telefoniczna', en: 'Phone Availability' },
      reviewTime: { pl: 'Czas odpowiedzi na review', en: 'Review Response Time' },
      canAttendShooting: { pl: 'Udział w nagraniach', en: 'Can Attend Shooting' },
      yes: { pl: 'Tak', en: 'Yes' },
      no: { pl: 'Nie', en: 'No' },
      viewWebsite: { pl: 'Zobacz stronę', en: 'View Website' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            {/* Profile Picture */}
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {profile.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.firstName}
                  className="w-full h-full object-cover"
                />
              ) : (
                `${profile.firstName[0]}${profile.lastName[0]}`
              )}
            </div>

            {/* Name & Basic Info */}
            <div>
              <h1 className="text-2xl font-bold mb-1">
                {profile.firstName} {profile.lastName}
              </h1>

              {profile.companyName && (
                <p className="text-lg text-gray-700 mb-2">@ {profile.companyName}</p>
              )}

              {profile.position && (
                <Badge variant="outline" className="mb-2">
                  <Briefcase className="w-3 h-3 mr-1" />
                  {profile.position}
                </Badge>
              )}

              <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                {profile.city && profile.country && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profile.city}, {profile.country}
                  </div>
                )}
                {profile.languages && profile.languages.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Languages className="w-4 h-4" />
                    {profile.languages.join(', ')}
                  </div>
                )}
              </div>
            </div>
          </div>

          {isOwnProfile && onEdit && (
            <Button onClick={onEdit} variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              {t('edit')}
            </Button>
          )}
        </div>
      </Card>

      {/* My Brands */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            {t('myBrands')}
          </h2>
          {isOwnProfile && onAddBrand && (
            <Button onClick={onAddBrand} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              {t('addBrand')}
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile.brands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 border-2 rounded-lg ${
                brand.id === profile.defaultBrandId
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300'
              } cursor-pointer`}
              onClick={() => isOwnProfile && onEditBrand && onEditBrand(brand.id)}
            >
              {/* Brand Logo */}
              {brand.logo && (
                <div className="w-16 h-16 mb-3 rounded overflow-hidden bg-white border border-gray-200 flex items-center justify-center">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              )}

              {/* Brand Name */}
              <h3 className="font-bold text-lg mb-2">{brand.name}</h3>

              {brand.id === profile.defaultBrandId && (
                <Badge className="mb-2 bg-indigo-600 text-white">
                  {t('defaultBrand')}
                </Badge>
              )}

              {/* Description */}
              {brand.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{brand.description}</p>
              )}

              {/* Brand Voice */}
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">{t('brandVoice')}:</p>
                <Badge className="bg-purple-100 text-purple-800 capitalize">
                  {brand.brandVoice.tone}
                </Badge>
              </div>

              {/* Industry */}
              {brand.industry && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">{t('industry')}:</p>
                  <Badge variant="outline">{brand.industry}</Badge>
                </div>
              )}

              {/* Colors */}
              {brand.colors && brand.colors.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">
                    {language === 'pl' ? 'Kolory:' : 'Colors:'}
                  </p>
                  <div className="flex gap-1">
                    {brand.colors.slice(0, 5).map((color, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 rounded border border-gray-300"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Links */}
              {brand.links && (
                <div className="flex flex-wrap gap-2">
                  {brand.links.website && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(brand.links.website, '_blank');
                      }}
                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <Globe className="w-3 h-3" />
                      {t('viewWebsite')}
                    </button>
                  )}
                  {brand.links.instagram && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(brand.links.instagram, '_blank');
                      }}
                      className="text-xs text-pink-600 hover:underline"
                    >
                      📸 IG
                    </button>
                  )}
                  {brand.links.facebook && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(brand.links.facebook, '_blank');
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      👥 FB
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          ))}

          {profile.brands.length === 0 && (
            <div className="col-span-2 p-8 text-center border-2 border-dashed border-gray-300 rounded-lg">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-3">
                {language === 'pl'
                  ? 'Nie dodano jeszcze żadnej marki'
                  : 'No brands added yet'}
              </p>
              {isOwnProfile && onAddBrand && (
                <Button onClick={onAddBrand} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  {t('addBrand')}
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Preferences & Style */}
      {profile.contentPreferences && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-600" />
            {t('preferences')}
          </h2>

          <div className="space-y-4">
            {/* Content Types */}
            {profile.contentPreferences.preferredTypes && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  {t('contentTypes')}:
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.contentPreferences.preferredTypes.map((type) => (
                    <Badge key={type} variant="outline" className="capitalize">
                      {type.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Visual Style */}
            {profile.contentPreferences.visualStyle && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  {t('visualStyle')}:
                </p>
                <Badge className="bg-indigo-100 text-indigo-800 capitalize">
                  {profile.contentPreferences.visualStyle}
                </Badge>
              </div>
            )}

            {/* Quality vs Budget */}
            {profile.contentPreferences.qualityVsBudget !== undefined && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  {t('qualityVsBudget')}:
                </p>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">{t('budget')}</span>
                  <div className="flex-1 h-3 bg-gradient-to-r from-green-500 via-yellow-500 to-purple-500 rounded-full relative">
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-indigo-600 rounded-full"
                      style={{
                        left: `${profile.contentPreferences.qualityVsBudget}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-600">{t('quality')}</span>
                </div>
              </div>
            )}

            {/* Average Budget */}
            {profile.contentPreferences.averageBudget && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                  {language === 'pl' ? 'Przeciętny budżet:' : 'Average Budget:'}
                </p>
                <Badge className="bg-green-100 text-green-800">
                  <DollarSign className="w-3 h-3 mr-1" />
                  {profile.contentPreferences.averageBudget.min.toLocaleString()} -{' '}
                  {profile.contentPreferences.averageBudget.max.toLocaleString()}{' '}
                  {profile.contentPreferences.averageBudget.currency}
                </Badge>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Engagement Level */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          {t('engagement')}
        </h2>

        <div className="p-4 bg-indigo-50 border-2 border-indigo-200 rounded-lg">
          <h3 className="font-bold text-lg mb-2">
            {ENGAGEMENT_LEVEL_LABELS[profile.engagementLevel][language]}
          </h3>
          <p className="text-sm text-gray-700">
            {ENGAGEMENT_LEVEL_LABELS[profile.engagementLevel].description[language]}
          </p>
        </div>
      </Card>

      {/* Availability */}
      {profile.availability && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            {t('availability')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.availability.reviewResponseTime && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">{t('reviewTime')}</p>
                <p className="font-semibold">{profile.availability.reviewResponseTime}</p>
              </div>
            )}

            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">{t('canAttendShooting')}</p>
              <p className="font-semibold">
                {profile.availability.canAttendShooting ? t('yes') : t('no')}
              </p>
            </div>

            {profile.availability.preferredCommunication && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">
                  {language === 'pl' ? 'Preferowana komunikacja' : 'Preferred Communication'}
                </p>
                <p className="font-semibold capitalize">
                  {profile.availability.preferredCommunication}
                </p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Statistics */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-indigo-600" />
          {t('statistics')}
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-indigo-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-indigo-600">
              {profile.totalOrders || 0}
            </p>
            <p className="text-sm text-gray-600">{t('totalOrders')}</p>
          </div>

          <div className="p-4 bg-orange-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-orange-600">
              {profile.activeOrders || 0}
            </p>
            <p className="text-sm text-gray-600">{t('activeOrders')}</p>
          </div>

          <div className="p-4 bg-green-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-green-600">
              {profile.completedOrders || 0}
            </p>
            <p className="text-sm text-gray-600">{t('completedOrders')}</p>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg text-center">
            <p className="text-xl font-bold text-purple-600">
              {profile.totalSpent ? `${profile.totalSpent.toLocaleString()} ${profile.currency}` : '-'}
            </p>
            <p className="text-sm text-gray-600">{t('totalSpent')}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
