import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { User, Mail, Phone, MapPin, Globe, Sparkles, Check, Info, Camera, Upload, AlertCircle, X, Cloud, CloudOff } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { showOnboardingStepCompletedToast } from '../../../utils/gamificationToasts';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/avatar';

interface PersonalInfoStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

const AVAILABLE_LANGUAGES = [
  { code: 'pl', label: 'Polski', flag: '🇵🇱' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
];

// Popular Polish cities for autocomplete
const POLISH_CITIES = [
  'Warszawa', 'Kraków', 'Wrocław', 'Poznań', 'Gdańsk', 'Szczecin', 'Bydgoszcz', 
  'Lublin', 'Białystok', 'Katowice', 'Gdynia', 'Częstochowa', 'Radom', 'Sosnowiec',
  'Toruń', 'Kielce', 'Gliwice', 'Zabrze', 'Bytom', 'Olsztyn', 'Bielsko-Biała',
  'Rzeszów', 'Ruda Śląska', 'Rybnik', 'Tychy', 'Dąbrowa Górnicza', 'Płock'
];

export function PersonalInfoStep({ data, onUpdate, onNext }: PersonalInfoStepProps) {
  const { language } = useI18n();
  
  const [isInitializing, setIsInitializing] = useState(true);
  const [formData, setFormData] = useState({
    firstName: data.firstName || '',
    lastName: data.lastName || '',
    stageName: data.stageName || '',
    email: data.email || '',
    phone: data.phone || '',
    city: data.city || '',
    country: data.country || '',
    languages: data.languages || [],
    avatar: data.avatar || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [cityAutocomplete, setCityAutocomplete] = useState<string[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [hasShownXPToast, setHasShownXPToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Initialize from localStorage
  useEffect(() => {
    // Simulate loading delay for skeleton
    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Auto-save indicator
  useEffect(() => {
    if (!isInitializing) {
      setIsSaving(true);
      const timer = setTimeout(() => {
        setIsSaving(false);
        setLastSaved(new Date());
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [formData, isInitializing]);

  // Check if all required fields are filled to show XP toast (only once)
  useEffect(() => {
    const allRequiredFieldsFilled = 
      formData.firstName.trim().length >= 2 &&
      formData.lastName.trim().length >= 2 &&
      formData.email.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) &&
      formData.phone.trim() &&
      formData.city.trim() &&
      formData.country.trim() &&
      formData.languages.length > 0;

    if (allRequiredFieldsFilled && !hasShownXPToast && !isInitializing) {
      setHasShownXPToast(true);
      showOnboardingStepCompletedToast(
        language === 'pl' ? 'Profil uzupełniony' : 'Profile completed',
        10,
        language
      );
    }
  }, [formData, hasShownXPToast, language, isInitializing]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // FirstName validation (min 2 chars, no only spaces)
    if (!formData.firstName.trim()) {
      newErrors.firstName = language === 'pl' ? 'Imię jest wymagane' : 'First name is required';
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = language === 'pl' ? 'Imię musi mieć min. 2 znaki' : 'First name must be at least 2 characters';
    }

    // LastName validation (no single word/spaces)
    if (!formData.lastName.trim()) {
      newErrors.lastName = language === 'pl' ? 'Nazwisko jest wymagane' : 'Last name is required';
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = language === 'pl' ? 'Nazwisko musi mieć min. 2 znaki' : 'Last name must be at least 2 characters';
    } else if (/^\s+$/.test(formData.lastName)) {
      newErrors.lastName = language === 'pl' ? 'Nazwisko nie może zawierać tylko spacji' : 'Last name cannot contain only spaces';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = language === 'pl' ? 'Email jest wymagany' : 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = language === 'pl' ? 'Nieprawidłowy format email' : 'Invalid email format';
    }

    // Phone validation (with +48 hint)
    if (!formData.phone.trim()) {
      newErrors.phone = language === 'pl' ? 'Telefon jest wymagany' : 'Phone is required';
    } else if (!/^\+?\d{9,15}$/.test(formData.phone.replace(/[\s-]/g, ''))) {
      newErrors.phone = language === 'pl' 
        ? 'Nieprawidłowy format (użyj +48 123 456 789)' 
        : 'Invalid format (use +48 123 456 789)';
    }

    // City validation
    if (!formData.city.trim()) {
      newErrors.city = language === 'pl' ? 'Miasto jest wymagane' : 'City is required';
    }

    // Country validation
    if (!formData.country.trim()) {
      newErrors.country = language === 'pl' ? 'Kraj jest wymagany' : 'Country is required';
    }

    // Languages validation (min 1)
    if (!formData.languages || formData.languages.length === 0) {
      newErrors.languages = language === 'pl' ? 'Wybierz przynajmniej 1 język' : 'Select at least 1 language';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: string, value: string | string[]) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    
    // Auto-add +48 prefix if phone doesn't start with +
    if (field === 'phone' && typeof value === 'string') {
      const cleanedPhone = value.trim();
      if (cleanedPhone && !cleanedPhone.startsWith('+')) {
        const phoneWithPrefix = `+48 ${cleanedPhone}`;
        newFormData.phone = phoneWithPrefix;
        setFormData(newFormData);
        onUpdate({ [field]: phoneWithPrefix });
      } else {
        onUpdate({ [field]: value });
      }
    } else {
      onUpdate({ [field]: value });
    }
    
    // Also update fullName for backward compatibility
    if (field === 'firstName' || field === 'lastName') {
      const firstName = field === 'firstName' ? value as string : formData.firstName;
      const lastName = field === 'lastName' ? value as string : formData.lastName;
      onUpdate({ fullName: `${firstName} ${lastName}`.trim() });
    }
    
    // City autocomplete
    if (field === 'city' && typeof value === 'string') {
      const filtered = POLISH_CITIES.filter(city => 
        city.toLowerCase().startsWith(value.toLowerCase())
      );
      setCityAutocomplete(filtered);
      setShowCityDropdown(value.length > 0 && filtered.length > 0);
    }
    
    // Clear error for this field when user types (only if touched)
    if (touched[field] && errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    
    // Hide city dropdown on blur (with delay for click to register)
    if (field === 'city') {
      setTimeout(() => setShowCityDropdown(false), 200);
    }
    
    // Validate this field on blur
    const newErrors = { ...errors };
    
    if (field === 'firstName') {
      if (!formData.firstName.trim()) {
        newErrors.firstName = language === 'pl' ? 'Imię jest wymagane' : 'First name is required';
      } else if (formData.firstName.trim().length < 2) {
        newErrors.firstName = language === 'pl' ? 'Imię musi mieć min. 2 znaki' : 'First name must be at least 2 characters';
      } else {
        delete newErrors.firstName;
      }
    }
    
    if (field === 'lastName') {
      if (!formData.lastName.trim()) {
        newErrors.lastName = language === 'pl' ? 'Nazwisko jest wymagane' : 'Last name is required';
      } else if (formData.lastName.trim().length < 2) {
        newErrors.lastName = language === 'pl' ? 'Nazwisko musi mieć min. 2 znaki' : 'Last name must be at least 2 characters';
      } else if (/^\s+$/.test(formData.lastName)) {
        newErrors.lastName = language === 'pl' ? 'Nazwisko nie może zawierać tylko spacji' : 'Last name cannot contain only spaces';
      } else {
        delete newErrors.lastName;
      }
    }
    
    setErrors(newErrors);
  };

  const toggleLanguage = (langCode: string) => {
    const newLanguages = formData.languages.includes(langCode)
      ? formData.languages.filter(l => l !== langCode)
      : [...formData.languages, langCode];
    
    handleChange('languages', newLanguages);
    setTouched(prev => ({ ...prev, languages: true }));
  };

  const handleCitySelect = (city: string) => {
    handleChange('city', city);
    setShowCityDropdown(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, this would upload to a server and get a URL
      // For now, we'll use a local URL preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const avatarUrl = reader.result as string;
        handleChange('avatar', avatarUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const getInitials = () => {
    const first = formData.firstName.charAt(0).toUpperCase();
    const last = formData.lastName.charAt(0).toUpperCase();
    return `${first}${last}` || '?';
  };

  const clearAllErrors = () => {
    setErrors({});
    setTouched({});
  };

  const hasAnyErrors = Object.keys(errors).length > 0;

  // Email is readonly if it's pre-filled from registration
  const emailIsVerified = data.email && data.email.length > 0;

  // Loading skeleton
  if (isInitializing) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse">
        {/* Header skeleton */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gray-200 rounded-full mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-3"></div>
          <div className="h-5 bg-gray-200 rounded w-64 mx-auto mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-80 mx-auto"></div>
        </div>

        {/* Privacy chips skeleton */}
        <div className="mb-8 bg-gray-100 rounded-xl p-4">
          <div className="h-4 bg-gray-200 rounded w-32 mb-3"></div>
          <div className="flex gap-2">
            <div className="h-8 bg-gray-200 rounded w-48"></div>
            <div className="h-8 bg-gray-200 rounded w-56"></div>
          </div>
        </div>

        {/* Form skeleton */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6">
          <div className="space-y-5">
            {/* Avatar skeleton */}
            <div className="flex items-center gap-6 pb-5 border-b border-gray-200">
              <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
              <div>
                <div className="h-10 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-48"></div>
              </div>
            </div>

            {/* Form fields skeleton */}
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-12 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Premium Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          {language === 'pl' ? 'Twój profil' : 'Your Profile'}
        </h2>
        <p className="text-gray-600 text-lg mb-2">
          {language === 'pl'
            ? 'To zajmie mniej niż minutę.'
            : 'This will take less than a minute.'}
        </p>
        <p className="text-sm text-gray-500">
          {language === 'pl'
            ? 'Używamy tego do dopasowania projektów i sprawnej komunikacji.'
            : 'We use this to match projects and ensure smooth communication.'}
        </p>
      </div>

      {/* Auto-save indicator */}
      <div className="flex justify-end mb-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          {isSaving ? (
            <>
              <Cloud className="w-4 h-4 animate-pulse text-blue-500" />
              <span className="text-blue-600">
                {language === 'pl' ? 'Zapisywanie...' : 'Saving...'}
              </span>
            </>
          ) : lastSaved ? (
            <>
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-green-600">
                {language === 'pl' ? 'Zapisano' : 'Saved'}
              </span>
            </>
          ) : (
            <>
              <CloudOff className="w-4 h-4 text-gray-400" />
              <span>{language === 'pl' ? 'Nie zapisano' : 'Not saved'}</span>
            </>
          )}
        </div>
      </div>

      {/* Error Recovery Banner */}
      {hasAnyErrors && Object.keys(touched).length > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-900 mb-2">
                {language === 'pl' 
                  ? 'Popraw błędy, aby kontynuować' 
                  : 'Please fix the errors to continue'}
              </p>
              <ul className="text-xs text-red-700 space-y-1 mb-3">
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>• {error}</li>
                ))}
              </ul>
              <button
                onClick={clearAllErrors}
                className="inline-flex items-center gap-2 text-xs font-medium text-red-700 hover:text-red-900 transition-colors"
              >
                <X className="w-3 h-3" />
                {language === 'pl' ? 'Wyczyść wszystkie błędy' : 'Clear all errors'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Promise Chips */}
      <div className="mb-8 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3 mb-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 mb-2">
              {language === 'pl' ? 'Twoje dane są chronione' : 'Your data is protected'}
            </p>
            <div className="flex flex-wrap gap-2">
              {/* Chip 1: Client visibility */}
              <div className="group relative">
                <div className="inline-flex items-center gap-2 bg-white border border-blue-300 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700 cursor-help hover:border-blue-500 transition-all">
                  <Check className="w-3 h-3 text-green-600" />
                  {language === 'pl' ? 'Klient widzi: imię, portfolio, oceny' : 'Client sees: name, portfolio, ratings'}
                </div>
                {/* Tooltip */}
                <div className="absolute left-0 top-full mt-2 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 shadow-xl">
                  {language === 'pl'
                    ? 'Klient widzi tylko informacje potrzebne do współpracy: Twoje imię, portfolio i oceny od poprzednich projektów.'
                    : 'Client sees only information needed for collaboration: your name, portfolio, and ratings from previous projects.'}
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-gray-900 transform rotate-45"></div>
                </div>
              </div>

              {/* Chip 2: Admin visibility */}
              <div className="group relative">
                <div className="inline-flex items-center gap-2 bg-white border border-purple-300 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700 cursor-help hover:border-purple-500 transition-all">
                  <Check className="w-3 h-3 text-green-600" />
                  {language === 'pl' ? 'Admin widzi: dane płatności i weryfikację' : 'Admin sees: payout & verification details'}
                </div>
                {/* Tooltip */}
                <div className="absolute left-0 top-full mt-2 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 shadow-xl">
                  {language === 'pl'
                    ? 'Tylko administratorzy HITRO widzą dane rozliczeniowe i weryfikacyjne. Są one niezbędne do wypłat i bezpieczeństwa.'
                    : 'Only HITRO administrators see payout and verification details. These are required for payments and security.'}
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-gray-900 transform rotate-45"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-600 ml-8">
          {language === 'pl'
            ? 'Twoje dane rozliczeniowe nie są widoczne dla klientów.'
            : 'Your payout details are not visible to clients.'}
        </p>
      </div>

      {/* Main Form Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6">
        <div className="space-y-5">
          {/* Avatar Section */}
          <div className="flex items-center gap-6 pb-5 border-b border-gray-200">
            <div className="relative">
              <Avatar className="w-20 h-20">
                {formData.avatar ? (
                  <AvatarImage src={formData.avatar} alt="Avatar" />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl font-bold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              {/* Upload button overlay */}
              <label 
                htmlFor="avatar-upload" 
                className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-40 rounded-full cursor-pointer transition-all group"
              >
                <Camera className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex-1">
              <label 
                htmlFor="avatar-upload" 
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg cursor-pointer transition-colors text-sm font-medium"
              >
                <Upload className="w-4 h-4" />
                {language === 'pl' ? 'Dodaj zdjęcie' : 'Add photo'}
              </label>
              <p className="text-xs text-gray-500 mt-2">
                {language === 'pl'
                  ? 'Opcjonalnie. Możesz dodać później.'
                  : 'Optional. You can add it later.'}
              </p>
            </div>
          </div>

          {/* First Name + Last Name */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Imię' : 'First Name'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                onBlur={() => handleBlur('firstName')}
                placeholder={language === 'pl' ? 'Jan' : 'John'}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  touched.firstName && errors.firstName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
              />
              {touched.firstName && errors.firstName && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span> {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Nazwisko' : 'Last Name'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                onBlur={() => handleBlur('lastName')}
                placeholder={language === 'pl' ? 'Kowalski' : 'Doe'}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  touched.lastName && errors.lastName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
              />
              {touched.lastName && errors.lastName && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span> {errors.lastName}
                </p>
              )}
            </div>
          </div>

          {/* Stage Name (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Sparkles className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Nazwa artystyczna' : 'Stage Name'}
              <span className="text-gray-400 ml-2 text-xs font-normal">
                ({language === 'pl' ? 'opcjonalnie' : 'optional'})
              </span>
            </label>
            <input
              type="text"
              value={formData.stageName}
              onChange={(e) => handleChange('stageName', e.target.value)}
              placeholder={language === 'pl' ? 'np. Jan Filmowiec' : 'e.g. John Filmmaker'}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <p className="text-xs text-gray-500 mt-1">
              {language === 'pl'
                ? 'Możesz dodać później. Będzie wyświetlana w Twoim profilu.'
                : 'You can add this later. It will be displayed on your profile.'}
            </p>
          </div>

          {/* Email (readonly if verified) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Email' : 'Email'}
              <span className="text-red-500 ml-1">*</span>
              {emailIsVerified && (
                <span className="ml-2 inline-flex items-center gap-1 text-xs text-green-600">
                  <Check className="w-3 h-3" />
                  {language === 'pl' ? 'Zweryfikowany' : 'Verified'}
                </span>
              )}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              readOnly={emailIsVerified}
              placeholder={language === 'pl' ? 'jan.kowalski@example.com' : 'john.doe@example.com'}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                emailIsVerified ? 'bg-gray-50 cursor-not-allowed' : ''
              } ${
                touched.email && errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
            />
            {touched.email && errors.email && (
              <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <span className="text-red-500">⚠</span> {errors.email}
              </p>
            )}
          </div>

          {/* Phone (with +48 hint) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Telefon' : 'Phone'}
              <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              onBlur={() => handleBlur('phone')}
              placeholder="+48 123 456 789"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                touched.phone && errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
            />
            {touched.phone && errors.phone && (
              <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <span className="text-red-500">⚠</span> {errors.phone}
              </p>
            )}
            {!touched.phone && !formData.phone.startsWith('+') && formData.phone.length > 0 && (
              <p className="text-blue-600 text-xs mt-1">
                💡 {language === 'pl' ? 'Dodajemy automatycznie +48' : 'We\'ll add +48 automatically'}
              </p>
            )}
          </div>

          {/* Location: City + Country */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Miasto (baza)' : 'City (base)'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                onBlur={() => handleBlur('city')}
                onFocus={() => formData.city && setCityAutocomplete(
                  POLISH_CITIES.filter(city => city.toLowerCase().startsWith(formData.city.toLowerCase()))
                )}
                placeholder={language === 'pl' ? 'Warszawa' : 'Warsaw'}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  touched.city && errors.city ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                autoComplete="off"
              />
              {/* Autocomplete dropdown */}
              {showCityDropdown && cityAutocomplete.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {cityAutocomplete.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => handleCitySelect(city)}
                      className="w-full px-4 py-2 text-left hover:bg-blue-50 transition-colors text-sm"
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
              {touched.city && errors.city && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span> {errors.city}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Kraj' : 'Country'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => handleChange('country', e.target.value)}
                onBlur={() => handleBlur('country')}
                placeholder={language === 'pl' ? 'Polska' : 'Poland'}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  touched.country && errors.country ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
              />
              {touched.country && errors.country && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <span className="text-red-500">⚠</span> {errors.country}
                </p>
              )}
            </div>
          </div>

          {/* Languages (Multi-select chips) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Globe className="w-4 h-4 inline mr-2" />
              {language === 'pl' ? 'Języki robocze' : 'Working Languages'}
              <span className="text-red-500 ml-1">*</span>
              <span className="text-gray-400 ml-2 text-xs font-normal">
                ({language === 'pl' ? 'min. 1' : 'min. 1'})
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_LANGUAGES.map((lang) => {
                const isSelected = formData.languages.includes(lang.code);
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => toggleLanguage(lang.code)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all font-medium ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span className="text-sm">{lang.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                  </button>
                );
              })}
            </div>
            {touched.languages && errors.languages && (
              <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                <span className="text-red-500">⚠</span> {errors.languages}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-2">
              {language === 'pl'
                ? 'Używamy tego do dopasowania projektów międzynarodowych.'
                : 'We use this to match international projects.'}
            </p>
          </div>
        </div>
      </div>

      {/* Optional reminder */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-800">
          💡 {language === 'pl'
            ? 'Możesz uzupełnić pozostałe szczegóły później w ustawieniach profilu.'
            : 'You can complete additional details later in your profile settings.'}
        </p>
      </div>
    </div>
  );
}
