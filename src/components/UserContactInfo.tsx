import { User } from '../App';
import { Phone, Mail, MapPin, Instagram, Linkedin, Facebook, Youtube, Globe, Building2, ExternalLink } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';

type UserContactInfoProps = {
  user: User;
  compact?: boolean; // If true, shows a more compact version
};

export function UserContactInfo({ user, compact = false }: UserContactInfoProps) {
  const { language } = useI18n();

  const formatSocialLink = (value: string | undefined, platform: 'instagram' | 'linkedin' | 'facebook' | 'youtube' | 'tiktok' | 'other'): string | null => {
    if (!value) return null;
    
    // If it already starts with http, return as is
    if (value.startsWith('http')) return value;
    
    // Handle @handles for Instagram
    if (platform === 'instagram' && value.startsWith('@')) {
      return `https://instagram.com/${value.replace('@', '')}`;
    }
    
    // Handle other platforms
    switch (platform) {
      case 'facebook':
        return `https://facebook.com/${value}`;
      case 'tiktok':
        return `https://tiktok.com/@${value.replace('@', '')}`;
      case 'youtube':
        return `https://youtube.com/${value}`;
      default:
        return value.startsWith('@') ? null : value;
    }
  };

  // Display full name or fallback to old name field
  const displayName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}`
    : user.name;

  // Check if user has any contact info
  const hasContactInfo = user.phoneNumber || user.personalAddress || user.social || user.company;

  if (!hasContactInfo && !compact) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500 text-sm">
        {language === 'pl' 
          ? 'Brak dodatkowych informacji kontaktowych'
          : 'No additional contact information available'}
      </div>
    );
  }

  if (compact) {
    return (
      <div className="space-y-2">
        {/* Email */}
        <div className="flex items-center gap-2 text-sm">
          <Mail className="w-4 h-4 text-gray-400" />
          <a href={`mailto:${user.email}`} className="text-blue-600 hover:underline">
            {user.email}
          </a>
        </div>

        {/* Phone */}
        {user.phoneNumber && (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-gray-400" />
            <a href={`tel:${user.phoneNumber}`} className="text-blue-600 hover:underline">
              {user.phoneNumber}
            </a>
          </div>
        )}

        {/* City */}
        {user.personalAddress?.city && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4 text-gray-400" />
            {user.personalAddress.city}, {user.personalAddress.country || ''}
          </div>
        )}

        {/* Company */}
        {user.company?.companyName && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Building2 className="w-4 h-4 text-gray-400" />
            {user.company.companyName}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Basic Contact */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <h5 className="text-sm text-gray-700 mb-3">
          {language === 'pl' ? 'Kontakt' : 'Contact'}
        </h5>
        
        <div className="space-y-2">
          {/* Email */}
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <a href={`mailto:${user.email}`} className="text-blue-600 hover:underline break-all">
              {user.email}
            </a>
          </div>

          {/* Phone */}
          {user.phoneNumber && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <a href={`tel:${user.phoneNumber}`} className="text-blue-600 hover:underline">
                {user.phoneNumber}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Address */}
      {user.personalAddress && (user.personalAddress.city || user.personalAddress.street) && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h5 className="text-sm text-gray-700 mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {language === 'pl' ? 'Adres' : 'Address'}
          </h5>
          
          <div className="text-sm text-gray-600 space-y-1">
            {user.personalAddress.street && (
              <div>
                {user.personalAddress.street} {user.personalAddress.buildingNumber}
                {user.personalAddress.apartmentNumber && `/${user.personalAddress.apartmentNumber}`}
              </div>
            )}
            {user.personalAddress.city && (
              <div>
                {user.personalAddress.postalCode && `${user.personalAddress.postalCode} `}
                {user.personalAddress.city}
              </div>
            )}
            {user.personalAddress.country && (
              <div>{user.personalAddress.country}</div>
            )}
          </div>
        </div>
      )}

      {/* Social Media */}
      {user.social && (user.social.instagram || user.social.linkedin || user.social.facebook || user.social.youtube || user.social.tiktok || user.social.otherUrl1 || user.social.otherUrl2) && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h5 className="text-sm text-gray-700 mb-3">
            {language === 'pl' ? 'Social media' : 'Social Media'}
          </h5>
          
          <div className="flex flex-wrap gap-2">
            {user.social.instagram && (
              <a
                href={formatSocialLink(user.social.instagram, 'instagram') || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity text-sm"
              >
                <Instagram className="w-4 h-4" />
                <span>{user.social.instagram.replace('https://instagram.com/', '@')}</span>
              </a>
            )}

            {user.social.linkedin && (
              <a
                href={formatSocialLink(user.social.linkedin, 'linkedin') || user.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
            )}

            {user.social.facebook && (
              <a
                href={formatSocialLink(user.social.facebook, 'facebook') || user.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <Facebook className="w-4 h-4" />
                <span>Facebook</span>
              </a>
            )}

            {user.social.youtube && (
              <a
                href={formatSocialLink(user.social.youtube, 'youtube') || user.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
              >
                <Youtube className="w-4 h-4" />
                <span>YouTube</span>
              </a>
            )}

            {user.social.tiktok && (
              <a
                href={formatSocialLink(user.social.tiktok, 'tiktok') || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm"
              >
                <span>🎵</span>
                <span>TikTok</span>
              </a>
            )}

            {user.social.otherUrl1 && (
              <a
                href={user.social.otherUrl1}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Link 1</span>
              </a>
            )}

            {user.social.otherUrl2 && (
              <a
                href={user.social.otherUrl2}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Link 2</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Company Data */}
      {user.company && (user.company.companyName || user.company.taxId) && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h5 className="text-sm text-gray-700 mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            {language === 'pl' ? 'Dane firmy' : 'Company Information'}
          </h5>
          
          <div className="space-y-2 text-sm text-gray-600">
            {user.company.companyName && (
              <div>
                <span className="text-gray-500">{language === 'pl' ? 'Nazwa:' : 'Name:'}</span>{' '}
                <span>{user.company.companyName}</span>
              </div>
            )}

            {user.company.taxId && (
              <div>
                <span className="text-gray-500">{language === 'pl' ? 'NIP/VAT:' : 'Tax ID:'}</span>{' '}
                <span>{user.company.taxId}</span>
              </div>
            )}

            {user.company.regon && (
              <div>
                <span className="text-gray-500">REGON:</span>{' '}
                <span>{user.company.regon}</span>
              </div>
            )}

            {user.company.websiteUrl && (
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-gray-400" />
                <a 
                  href={user.company.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {user.company.websiteUrl}
                </a>
              </div>
            )}

            {user.company.companyAddress && (user.company.companyAddress.city || user.company.companyAddress.street) && (
              <div className="pt-2 mt-2 border-t border-gray-100">
                <div className="text-xs text-gray-500 mb-1">
                  {language === 'pl' ? 'Adres firmy:' : 'Company address:'}
                </div>
                {user.company.companyAddress.street && (
                  <div>
                    {user.company.companyAddress.street} {user.company.companyAddress.buildingNumber}
                  </div>
                )}
                {user.company.companyAddress.city && (
                  <div>
                    {user.company.companyAddress.postalCode && `${user.company.companyAddress.postalCode} `}
                    {user.company.companyAddress.city}
                  </div>
                )}
                {user.company.companyAddress.country && (
                  <div>{user.company.companyAddress.country}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
