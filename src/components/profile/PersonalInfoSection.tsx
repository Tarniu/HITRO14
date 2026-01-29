import { useState } from 'react';
import { Camera, Save, MapPin, Phone, Globe, Instagram, Linkedin, Facebook, Youtube, Link as LinkIcon, Building2, AlertTriangle, Plus, X, ExternalLink, DollarSign } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { UserAddress, UserCompany, UserSocialLinks } from '../../types/userProfile';
import { toast } from 'sonner';
import { User } from '../../App';

type PersonalInfoSectionProps = {
  user?: User; // Optional: if passed, use this instead of context
};

export function PersonalInfoSection({ user: passedUser }: PersonalInfoSectionProps) {
  const { currentUser, updateUser } = useUser();
  const { t, language } = useI18n();
  
  // Use passed user or fall back to context
  const user = passedUser || currentUser;
  
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || user?.avatar || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  
  // Personal Address
  const [personalAddress, setPersonalAddress] = useState<UserAddress>(user?.personalAddress || {
    street: '',
    buildingNumber: '',
    apartmentNumber: '',
    postalCode: '',
    city: '',
    country: ''
  });
  
  // Social Links
  const [social, setSocial] = useState<UserSocialLinks>(user?.social || {
    instagram: '',
    linkedin: '',
    facebook: '',
    tiktok: '',
    youtube: '',
    otherUrl1: '',
    otherUrl2: ''
  });
  
  // Company Data
  const [company, setCompany] = useState<UserCompany>(user?.company || {
    companyName: '',
    taxId: '',
    regon: '',
    websiteUrl: '',
    companyAddress: {
      street: '',
      buildingNumber: '',
      postalCode: '',
      city: '',
      country: ''
    }
  });
  
  // Portfolio Links (for talents)
  const [portfolioLinks, setPortfolioLinks] = useState<Array<{ title: string; url: string; type: string }>>(
    user?.profile?.portfolioLinks || []
  );
  const [newPortfolioUrl, setNewPortfolioUrl] = useState('');
  const [newPortfolioTitle, setNewPortfolioTitle] = useState('');
  const [newPortfolioType, setNewPortfolioType] = useState('portfolio');
  
  // NEW: Roles & Skills (for talents)
  const [rolesWithLevels, setRolesWithLevels] = useState<Array<{ roleId: string; level: string }>>(
    user?.profile?.rolesWithLevels || []
  );
  const [newRoleId, setNewRoleId] = useState('');
  const [newRoleLevel, setNewRoleLevel] = useState('');
  
  // NEW: Rates (for talents)
  const [hourlyRate, setHourlyRate] = useState(user?.profile?.hourlyRate || 0);
  const [dayRate, setDayRate] = useState(user?.profile?.dayRate || 0);
  
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  // Validate URL
  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  // Add portfolio link
  const handleAddPortfolioLink = () => {
    if (!newPortfolioUrl.trim()) {
      toast.error(
        language === 'pl' ? 'Wprowadź URL' : 'Enter URL',
        {
          description: language === 'pl' 
            ? 'URL nie może być pusty'
            : 'URL cannot be empty'
        }
      );
      return;
    }

    if (!isValidUrl(newPortfolioUrl)) {
      toast.error(
        language === 'pl' ? 'Nieprawidłowy URL' : 'Invalid URL',
        {
          description: language === 'pl' 
            ? 'Wprowadź poprawny adres URL (np. https://example.com)'
            : 'Enter a valid URL (e.g. https://example.com)'
        }
      );
      return;
    }

    const newLink = {
      title: newPortfolioTitle.trim() || newPortfolioUrl,
      url: newPortfolioUrl.trim(),
      type: newPortfolioType
    };

    setPortfolioLinks([...portfolioLinks, newLink]);
    setNewPortfolioUrl('');
    setNewPortfolioTitle('');
    setNewPortfolioType('portfolio');

    toast.success(
      language === 'pl' ? 'Link dodany' : 'Link added',
      {
        description: language === 'pl' 
          ? 'Pamiętaj aby zapisać zmiany'
          : 'Remember to save changes'
      }
    );
  };

  // Remove portfolio link
  const handleRemovePortfolioLink = (index: number) => {
    setPortfolioLinks(portfolioLinks.filter((_, i) => i !== index));
    toast.info(
      language === 'pl' ? 'Link usunięty' : 'Link removed',
      {
        description: language === 'pl' 
          ? 'Pamiętaj aby zapisać zmiany'
          : 'Remember to save changes'
      }
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Validate phone number (basic)
    if (phoneNumber && (phoneNumber.length < 6 || phoneNumber.length > 20)) {
      toast.error(
        language === 'pl' ? 'Nieprawidłowy numer telefonu' : 'Invalid phone number',
        {
          description: language === 'pl' 
            ? 'Numer telefonu powinien mieć 6-20 znaków'
            : 'Phone number should be 6-20 characters'
        }
      );
      setIsSaving(false);
      return;
    }
    
    // DEBUG LOGGING
    console.log('[PersonalInfoSection] Saving profile with portfolioLinks:', portfolioLinks);
    console.log('[PersonalInfoSection] Portfolio links count:', portfolioLinks.length);
    
    // Update user with new data including portfolio
    updateUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      avatarUrl: avatarUrl.trim(),
      phoneNumber: phoneNumber.trim(),
      personalAddress,
      social,
      company,
      // Update name for backward compatibility
      name: `${firstName.trim()} ${lastName.trim()}`.trim() || user.name,
      // Update portfolio if user is talent
      ...(user.type === 'talent' && {
        profile: {
          ...user.profile,
          portfolioLinks: portfolioLinks,
          rolesWithLevels: rolesWithLevels,
          hourlyRate: hourlyRate,
          dayRate: dayRate
        }
      })
    });

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsSaving(false);
    
    toast.success(
      language === 'pl' ? 'Profil zaktualizowany' : 'Profile updated',
      {
        description: language === 'pl' 
          ? 'Twoje dane zostały pomyślnie zapisane'
          : 'Your information has been saved successfully'
      }
    );
    
    // DEBUG: Log user state after save
    console.log('[PersonalInfoSection] Save complete. Check user.profile.portfolioLinks in next render.');
  };

  const displayName = firstName && lastName 
    ? `${firstName} ${lastName}`
    : user.name;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-gray-900">
          {language === 'pl' ? 'Dane osobowe' : 'Personal information'}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          {language === 'pl' 
            ? 'Zaktualizuj zdjęcie i dane osobowe'
            : 'Update your photo and personal details'}
        </p>
      </div>

      {/* Avatar */}
      <div className="flex items-start gap-6 p-6 bg-gray-50 rounded-lg">
        <div className="relative">
          <img
            src={avatarUrl || user.avatar}
            alt={displayName}
            className="w-24 h-24 rounded-full object-cover"
          />
          <button className="absolute bottom-0 right-0 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-700 transition-colors">
            <Camera className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1">
          <label className="block text-sm text-gray-700 mb-2">
            {language === 'pl' ? 'URL zdjęcia' : 'Avatar URL'}
          </label>
          <input
            type="text"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <p className="text-xs text-gray-500 mt-2">
            {language === 'pl' 
              ? 'Wklej link do swojego zdjęcia profilowego'
              : 'Paste a link to your profile photo'}
          </p>
        </div>
      </div>

      {/* Name fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            {language === 'pl' ? 'Imię' : 'First name'}
          </label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder={language === 'pl' ? 'Jan' : 'John'}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            {language === 'pl' ? 'Nazwisko' : 'Last name'}
          </label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder={language === 'pl' ? 'Kowalski' : 'Doe'}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
      </div>

      {/* Email (read-only) */}
      <div>
        <label className="block text-sm text-gray-700 mb-2">
          {language === 'pl' ? 'Adres email' : 'Email address'}
        </label>
        <input
          type="email"
          value={user.email}
          disabled
          className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500 mt-2">
          {language === 'pl' ? 'Email nie może być zmieniony' : 'Email cannot be changed'}
        </p>
      </div>

      {/* Phone Number */}
      <div>
        <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
          <Phone className="w-4 h-4" />
          {language === 'pl' ? 'Numer telefonu' : 'Phone number'}
        </label>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder={language === 'pl' ? '+48 123 456 789' : '+1 234 567 890'}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
        />
        <p className="text-xs text-gray-500 mt-2">
          {language === 'pl' 
            ? 'Numer kontaktowy widoczny dla innych użytkowników w projektach'
            : 'Contact number visible to other users in projects'}
        </p>
      </div>

      {/* Role (read-only) */}
      <div>
        <label className="block text-sm text-gray-700 mb-2">
          {language === 'pl' ? 'Rola' : 'Role'}
        </label>
        <div className="px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-900 capitalize">
          {t(`label.${user.type}`)}
        </div>
      </div>

      {/* ========== PERSONAL ADDRESS ========== */}
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-gray-900 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-gray-600" />
          {language === 'pl' ? 'Adres zamieszkania' : 'Residential Address'}
        </h4>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Ulica' : 'Street'}
              </label>
              <input
                type="text"
                value={personalAddress.street || ''}
                onChange={(e) => setPersonalAddress({ ...personalAddress, street: e.target.value })}
                placeholder={language === 'pl' ? 'Rynek' : 'Main Street'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Nr budynku' : 'Building No.'}
              </label>
              <input
                type="text"
                value={personalAddress.buildingNumber || ''}
                onChange={(e) => setPersonalAddress({ ...personalAddress, buildingNumber: e.target.value })}
                placeholder="14"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Nr mieszkania' : 'Apartment No.'}
              </label>
              <input
                type="text"
                value={personalAddress.apartmentNumber || ''}
                onChange={(e) => setPersonalAddress({ ...personalAddress, apartmentNumber: e.target.value })}
                placeholder="5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Kod pocztowy' : 'Postal Code'}
              </label>
              <input
                type="text"
                value={personalAddress.postalCode || ''}
                onChange={(e) => setPersonalAddress({ ...personalAddress, postalCode: e.target.value })}
                placeholder={language === 'pl' ? '50-101' : '10001'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Miasto' : 'City'}
              </label>
              <input
                type="text"
                value={personalAddress.city || ''}
                onChange={(e) => setPersonalAddress({ ...personalAddress, city: e.target.value })}
                placeholder={language === 'pl' ? 'Wrocław' : 'New York'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Kraj' : 'Country'}
            </label>
            <input
              type="text"
              value={personalAddress.country || ''}
              onChange={(e) => setPersonalAddress({ ...personalAddress, country: e.target.value })}
              placeholder={language === 'pl' ? 'Polska' : 'United States'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>
      </div>

      {/* ========== SOCIAL MEDIA ========== */}
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-gray-900 mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-gray-600" />
          {language === 'pl' ? 'Social media' : 'Social Media'}
        </h4>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl' 
            ? 'Linki do swoich profili - możesz wpisać URL lub @handle'
            : 'Links to your profiles - you can enter URL or @handle'}
        </p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
              <Instagram className="w-4 h-4" />
              Instagram
            </label>
            <input
              type="text"
              value={social.instagram || ''}
              onChange={(e) => setSocial({ ...social, instagram: e.target.value })}
              placeholder="@username or https://instagram.com/username"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
              <Linkedin className="w-4 h-4" />
              LinkedIn
            </label>
            <input
              type="text"
              value={social.linkedin || ''}
              onChange={(e) => setSocial({ ...social, linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
              <Facebook className="w-4 h-4" />
              Facebook
            </label>
            <input
              type="text"
              value={social.facebook || ''}
              onChange={(e) => setSocial({ ...social, facebook: e.target.value })}
              placeholder="https://facebook.com/username"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                TikTok
              </label>
              <input
                type="text"
                value={social.tiktok || ''}
                onChange={(e) => setSocial({ ...social, tiktok: e.target.value })}
                placeholder="@username"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
                <Youtube className="w-4 h-4" />
                YouTube
              </label>
              <input
                type="text"
                value={social.youtube || ''}
                onChange={(e) => setSocial({ ...social, youtube: e.target.value })}
                placeholder="https://youtube.com/@channel"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
                <LinkIcon className="w-4 h-4" />
                {language === 'pl' ? 'Inny link 1' : 'Other URL 1'}
              </label>
              <input
                type="text"
                value={social.otherUrl1 || ''}
                onChange={(e) => setSocial({ ...social, otherUrl1: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
                <LinkIcon className="w-4 h-4" />
                {language === 'pl' ? 'Inny link 2' : 'Other URL 2'}
              </label>
              <input
                type="text"
                value={social.otherUrl2 || ''}
                onChange={(e) => setSocial({ ...social, otherUrl2: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========== PORTFOLIO LINKS (for talents) ========== */}
      {user.type === 'talent' && (
        <div id="portfolio-list" className="pt-6 border-t border-gray-200 scroll-mt-24">
          <h4 className="text-gray-900 mb-4 flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-gray-600" />
            {language === 'pl' ? 'Portfolio i prace' : 'Portfolio & Works'}
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            {language === 'pl' 
              ? 'Dodaj linki do swojego portfolio, prac, showreeli i projektów. Profile z 3+ linkami są częściej wybierane przez klientów.'
              : 'Add links to your portfolio, works, showreels and projects. Profiles with 3+ links get hired more often.'}
          </p>
          
          {/* Add new portfolio link */}
          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5">
                <input
                  type="url"
                  value={newPortfolioUrl}
                  onChange={(e) => setNewPortfolioUrl(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddPortfolioLink()}
                  placeholder="https://..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  value={newPortfolioTitle}
                  onChange={(e) => setNewPortfolioTitle(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddPortfolioLink()}
                  placeholder={language === 'pl' ? 'Tytu (opcjonalnie)' : 'Title (optional)'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="md:col-span-2">
                <select
                  value={newPortfolioType}
                  onChange={(e) => setNewPortfolioType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="portfolio">Portfolio</option>
                  <option value="showreel">Showreel</option>
                  <option value="work">{language === 'pl' ? 'Praca' : 'Work'}</option>
                  <option value="project">{language === 'pl' ? 'Projekt' : 'Project'}</option>
                </select>
              </div>
              <div className="md:col-span-1">
                <button
                  onClick={handleAddPortfolioLink}
                  className="w-full h-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center"
                  title={language === 'pl' ? 'Dodaj link' : 'Add link'}
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Display portfolio links */}
          {portfolioLinks && portfolioLinks.length > 0 ? (
            <div className="space-y-2">
              {portfolioLinks.map((link: any, index: number) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors group">
                  <LinkIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {link.title || link.url}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 uppercase font-medium">
                        {link.type || 'link'}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <a 
                        href={link.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-purple-600 hover:text-purple-800 truncate flex items-center gap-1"
                      >
                        {link.url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemovePortfolioLink(index)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 bg-red-600 text-white rounded-md hover:bg-red-700"
                    title={language === 'pl' ? 'Usuń' : 'Remove'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <LinkIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Brak linków portfolio' : 'No portfolio links'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl' 
                  ? 'Dodaj swój pierwszy link używając formularza powyżej'
                  : 'Add your first link using the form above'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ========== COMPANY DATA ========== */}
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-gray-900 mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-gray-600" />
          {language === 'pl' ? 'Dane firmy' : 'Company Data'}
        </h4>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl' 
            ? 'Wypełnij jeśli prowadzisz działalność gospodarczą'
            : 'Fill in if you run a business'}
        </p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              {language === 'pl' ? 'Nazwa firmy' : 'Company Name'}
            </label>
            <input
              type="text"
              value={company.companyName || ''}
              onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
              placeholder={language === 'pl' ? 'Moja Firma Sp. z o.o.' : 'My Company LLC'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'NIP / VAT ID' : 'Tax ID / VAT'}
              </label>
              <input
                type="text"
                value={company.taxId || ''}
                onChange={(e) => setCompany({ ...company, taxId: e.target.value })}
                placeholder={language === 'pl' ? '1234567890' : '12-3456789'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">
                REGON {language === 'pl' ? '(opcjonalnie)' : '(optional)'}
              </label>
              <input
                type="text"
                value={company.regon || ''}
                onChange={(e) => setCompany({ ...company, regon: e.target.value })}
                placeholder="123456789"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
              <Globe className="w-4 h-4" />
              {language === 'pl' ? 'Strona www' : 'Website URL'}
            </label>
            <input
              type="text"
              value={company.websiteUrl || ''}
              onChange={(e) => setCompany({ ...company, websiteUrl: e.target.value })}
              placeholder="https://www.mycompany.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {/* Company Address */}
          <div className="pt-4">
            <label className="block text-sm text-gray-700 mb-3">
              {language === 'pl' ? 'Adres firmy' : 'Company Address'}
            </label>
            
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={company.companyAddress?.street || ''}
                    onChange={(e) => setCompany({ 
                      ...company, 
                      companyAddress: { ...company.companyAddress, street: e.target.value }
                    })}
                    placeholder={language === 'pl' ? 'Ulica' : 'Street'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={company.companyAddress?.buildingNumber || ''}
                    onChange={(e) => setCompany({ 
                      ...company, 
                      companyAddress: { ...company.companyAddress, buildingNumber: e.target.value }
                    })}
                    placeholder={language === 'pl' ? 'Nr' : 'No.'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <input
                    type="text"
                    value={company.companyAddress?.postalCode || ''}
                    onChange={(e) => setCompany({ 
                      ...company, 
                      companyAddress: { ...company.companyAddress, postalCode: e.target.value }
                    })}
                    placeholder={language === 'pl' ? 'Kod pocztowy' : 'Postal Code'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={company.companyAddress?.city || ''}
                    onChange={(e) => setCompany({ 
                      ...company, 
                      companyAddress: { ...company.companyAddress, city: e.target.value }
                    })}
                    placeholder={language === 'pl' ? 'Miasto' : 'City'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={company.companyAddress?.country || ''}
                    onChange={(e) => setCompany({ 
                      ...company, 
                      companyAddress: { ...company.companyAddress, country: e.target.value }
                    })}
                    placeholder={language === 'pl' ? 'Kraj' : 'Country'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== ROLES & SKILLS (for talents) ========== */}
      {user.type === 'talent' && (
        <div id="roles-section" className="pt-6 border-t border-gray-200 scroll-mt-24">
          <h4 className="text-gray-900 mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-gray-600" />
            {language === 'pl' ? 'Role i umiejętności' : 'Roles & Skills'}
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            {language === 'pl' 
              ? 'Określ swoje główne role i poziom zaawansowania'
              : 'Define your main roles and skill level'}
          </p>
          
          {/* Display roles */}
          {rolesWithLevels && rolesWithLevels.length > 0 ? (
            <div className="space-y-2 mb-4">
              {rolesWithLevels.map((role: any, index: number) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 capitalize">
                      {role.roleId}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      Level: {role.level}
                    </p>
                  </div>
                  <button
                    onClick={() => setRolesWithLevels(rolesWithLevels.filter((_, i) => i !== index))}
                    className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    title={language === 'pl' ? 'Usuń' : 'Remove'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 mb-4">
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Brak określonych ról' : 'No roles defined'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl' 
                  ? 'Dodaj swoje role aby otrzymywać dopasowane oferty'
                  : 'Add your roles to receive matched offers'}
              </p>
            </div>
          )}

          {/* Add new role */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <select
                value={newRoleId}
                onChange={(e) => setNewRoleId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">{language === 'pl' ? 'Wybierz rolę' : 'Select role'}</option>
                <option value="cinematographer">Cinematographer</option>
                <option value="photographer">Photographer</option>
                <option value="editor">Editor</option>
                <option value="colorist">Colorist</option>
                <option value="director">Director</option>
                <option value="producer">Producer</option>
                <option value="sound-engineer">Sound Engineer</option>
                <option value="gaffer">Gaffer</option>
                <option value="grip">Grip</option>
                <option value="ac">AC (Assistant Camera)</option>
                <option value="stylist">Stylist</option>
                <option value="makeup-artist">Makeup Artist</option>
              </select>
            </div>
            <div>
              <select
                value={newRoleLevel}
                onChange={(e) => setNewRoleLevel(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">{language === 'pl' ? 'Wybierz poziom' : 'Select level'}</option>
                <option value="beginner">{language === 'pl' ? 'Początkujący' : 'Beginner'}</option>
                <option value="intermediate">{language === 'pl' ? 'Średniozaawansowany' : 'Intermediate'}</option>
                <option value="advanced">{language === 'pl' ? 'Zaawansowany' : 'Advanced'}</option>
                <option value="expert">{language === 'pl' ? 'Ekspert' : 'Expert'}</option>
              </select>
            </div>
            <div>
              <button
                onClick={() => {
                  if (newRoleId && newRoleLevel) {
                    setRolesWithLevels([...rolesWithLevels, { roleId: newRoleId, level: newRoleLevel }]);
                    setNewRoleId('');
                    setNewRoleLevel('');
                    toast.success(
                      language === 'pl' ? 'Rola dodana' : 'Role added',
                      {
                        description: language === 'pl' 
                          ? 'Pamiętaj aby zapisać zmiany'
                          : 'Remember to save changes'
                      }
                    );
                  } else {
                    toast.error(
                      language === 'pl' ? 'Wypełnij wszystkie pola' : 'Fill all fields'
                    );
                  }
                }}
                className="w-full h-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                {language === 'pl' ? 'Dodaj' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== RATES (for talents) ========== */}
      {user.type === 'talent' && (
        <div id="rates-section" className="pt-6 border-t border-gray-200 scroll-mt-24">
          <h4 className="text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-gray-600" />
            {language === 'pl' ? 'Stawki' : 'Rates'}
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            {language === 'pl' 
              ? 'Określ swoje oczekiwane stawki. Te informacje pomogą w dopasowaniu odpowiednich projektów.'
              : 'Set your expected rates. This information will help match appropriate projects.'}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Stawka godzinowa' : 'Hourly Rate'}
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  value={hourlyRate || ''}
                  onChange={(e) => {
                    const newHourlyRate = Number(e.target.value);
                    setHourlyRate(newHourlyRate);
                    setDayRate(newHourlyRate * 8);
                  }}
                  placeholder="50"
                  min="0"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl' ? 'USD za godzinę' : 'USD per hour'}
              </p>
            </div>
            
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Stawka dzienna' : 'Day Rate'}
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  value={dayRate || ''}
                  placeholder="400"
                  min="0"
                  disabled
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl' ? 'USD za dzień (8h) - obliczane automatycznie' : 'USD per day (8h) - calculated automatically'}
              </p>
            </div>
          </div>
          
          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-900">
              <strong>💡 {language === 'pl' ? 'Wskazówka' : 'Tip'}:</strong>{' '}
              {language === 'pl' 
                ? 'Te stawki są prywatne i służą tylko do dopasowania projektów. Ostateczne stawki są negocjowane indywidualnie.'
                : 'These rates are private and used only for project matching. Final rates are negotiated individually.'}
            </p>
          </div>
        </div>
      )}

      {/* Save button */}
      <div className="flex justify-end pt-6 border-t border-gray-200">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          {isSaving 
            ? (language === 'pl' ? 'Zapisywanie...' : 'Saving...') 
            : (language === 'pl' ? 'Zapisz zmiany' : 'Save changes')}
        </button>
      </div>
    </div>
  );
}