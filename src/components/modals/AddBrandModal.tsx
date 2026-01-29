import { useState } from 'react';
import { X, Upload, Sparkles, MessageCircle, BookOpen } from 'lucide-react';
import { Button } from '../ui/button';

export interface NewBrandData {
  // Basic Info
  name: string;
  companyName: string;
  websiteUrl: string;
  productsShortDesc: string;
  logoUrl?: string;
  
  // Brand Voice
  brandVoice: {
    essence: string;
    personality: string;
    toneOfVoice: string;
    targetAudience: string;
    doSayExamples: string[];
    dontSayExamples: string[];
    keywords: string[];
    forbiddenWords: string[];
    visualNotes: string;
  };
  
  // Brand Guidelines
  hasBrandbook: boolean;
  brandbookLink: string;
}

interface AddBrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (brandData: NewBrandData) => void;
  language: 'pl' | 'en';
}

type TabType = 'basic' | 'voice' | 'guidelines';

export function AddBrandModal({ isOpen, onClose, onSave, language }: AddBrandModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  
  const [formData, setFormData] = useState<NewBrandData>({
    name: '',
    companyName: '',
    websiteUrl: '',
    productsShortDesc: '',
    logoUrl: '',
    brandVoice: {
      essence: '',
      personality: '',
      toneOfVoice: '',
      targetAudience: '',
      doSayExamples: [],
      dontSayExamples: [],
      keywords: [],
      forbiddenWords: [],
      visualNotes: ''
    },
    hasBrandbook: false,
    brandbookLink: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  // Temp state for array inputs
  const [doSayInput, setDoSayInput] = useState('');
  const [dontSayInput, setDontSayInput] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [forbiddenWordInput, setForbiddenWordInput] = useState('');

  if (!isOpen) return null;

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Only validate required fields from Basic Info tab
    if (!formData.name.trim()) {
      newErrors.name = language === 'pl' ? 'Nazwa brandu jest wymagana' : 'Brand name is required';
    }

    if (!formData.productsShortDesc.trim()) {
      newErrors.productsShortDesc = language === 'pl' ? 'Opis produktów jest wymagany' : 'Products description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
      // Reset form
      setFormData({
        name: '',
        companyName: '',
        websiteUrl: '',
        productsShortDesc: '',
        logoUrl: '',
        brandVoice: {
          essence: '',
          personality: '',
          toneOfVoice: '',
          targetAudience: '',
          doSayExamples: [],
          dontSayExamples: [],
          keywords: [],
          forbiddenWords: [],
          visualNotes: ''
        },
        hasBrandbook: false,
        brandbookLink: ''
      });
      setErrors({});
      setActiveTab('basic');
      setDoSayInput('');
      setDontSayInput('');
      setKeywordInput('');
      setForbiddenWordInput('');
    }
  };

  const handleClose = () => {
    // Reset form on close
    setFormData({
      name: '',
      companyName: '',
      websiteUrl: '',
      productsShortDesc: '',
      logoUrl: '',
      brandVoice: {
        essence: '',
        personality: '',
        toneOfVoice: '',
        targetAudience: '',
        doSayExamples: [],
        dontSayExamples: [],
        keywords: [],
        forbiddenWords: [],
        visualNotes: ''
      },
      hasBrandbook: false,
      brandbookLink: ''
    });
    setErrors({});
    setActiveTab('basic');
    setDoSayInput('');
    setDontSayInput('');
    setKeywordInput('');
    setForbiddenWordInput('');
    onClose();
  };

  const addArrayItem = (field: 'doSayExamples' | 'dontSayExamples' | 'keywords' | 'forbiddenWords', value: string) => {
    if (value.trim()) {
      setFormData({
        ...formData,
        brandVoice: {
          ...formData.brandVoice,
          [field]: [...formData.brandVoice[field], value.trim()]
        }
      });
    }
  };

  const removeArrayItem = (field: 'doSayExamples' | 'dontSayExamples' | 'keywords' | 'forbiddenWords', index: number) => {
    setFormData({
      ...formData,
      brandVoice: {
        ...formData.brandVoice,
        [field]: formData.brandVoice[field].filter((_, i) => i !== index)
      }
    });
  };

  const tabs = [
    { id: 'basic' as TabType, label: language === 'pl' ? 'Podstawowe' : 'Basic Info', icon: Sparkles },
    { id: 'voice' as TabType, label: language === 'pl' ? 'Brand Voice' : 'Brand Voice', icon: MessageCircle },
    { id: 'guidelines' as TabType, label: language === 'pl' ? 'Brandbook' : 'Brandbook', icon: BookOpen }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl text-gray-900">
            {language === 'pl' ? 'Dodaj nowy brand' : 'Add New Brand'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6 bg-gray-50">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-6">
              {/* Brand Name */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Nazwa brandu' : 'Brand Name'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={language === 'pl' ? 'np. Tarnowski Media' : 'e.g. Tarnowski Media'}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* Company Name */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Nazwa firmy (opcjonalnie)' : 'Company Name (optional)'}
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder={language === 'pl' ? 'np. Tarnowski Media Group' : 'e.g. Tarnowski Media Group'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Website URL */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Strona internetowa (opcjonalnie)' : 'Website (optional)'}
                </label>
                <input
                  type="url"
                  value={formData.websiteUrl}
                  onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                  placeholder={language === 'pl' ? 'https://example.com' : 'https://example.com'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Products Description */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Krótki opis produktów/usług' : 'Short products/services description'} <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.productsShortDesc}
                  onChange={(e) => setFormData({ ...formData, productsShortDesc: e.target.value })}
                  placeholder={language === 'pl' ? 'Opisz czym zajmuje się Twój brand...' : 'Describe what your brand does...'}
                  rows={3}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                    errors.productsShortDesc ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.productsShortDesc && <p className="text-sm text-red-500 mt-1">{errors.productsShortDesc}</p>}
              </div>

              {/* Logo URL */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'URL logo (opcjonalnie)' : 'Logo URL (optional)'}
                </label>
                <div className="flex gap-3">
                  <input
                    type="url"
                    value={formData.logoUrl}
                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                    placeholder={language === 'pl' ? 'https://example.com/logo.png' : 'https://example.com/logo.png'}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {formData.logoUrl && (
                    <div className="w-12 h-12 border border-gray-300 rounded-lg overflow-hidden flex items-center justify-center bg-gray-50">
                      <img
                        src={formData.logoUrl}
                        alt="Logo preview"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'pl' 
                    ? 'Możesz dodać link do logo lub pominąć - automatycznie utworzymy logo z inicjałów' 
                    : 'You can add a logo link or skip - we\'ll create an initial-based logo'}
                </p>
              </div>
            </div>
          )}

          {/* Brand Voice Tab */}
          {activeTab === 'voice' && (
            <div className="space-y-6">
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200 mb-6">
                <p className="text-sm text-indigo-900">
                  {language === 'pl'
                    ? '💡 Brand Voice to kompas dla wszystkich działań komunikacyjnych. Określ jak Twoja marka mówi i zachowuje się.'
                    : '💡 Brand Voice is a compass for all communication activities. Define how your brand speaks and behaves.'}
                </p>
              </div>

              {/* Essence */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Esencja marki' : 'Brand Essence'}
                </label>
                <textarea
                  value={formData.brandVoice.essence}
                  onChange={(e) => setFormData({
                    ...formData,
                    brandVoice: { ...formData.brandVoice, essence: e.target.value }
                  })}
                  placeholder={language === 'pl' ? 'np. Profesjonalizm z ludzką twarzą. Pomagamy firmom tworzyć autentyczne historie.' : 'e.g. Professionalism with a human face. We help companies create authentic stories.'}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Personality */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Osobowość' : 'Personality'}
                </label>
                <input
                  type="text"
                  value={formData.brandVoice.personality}
                  onChange={(e) => setFormData({
                    ...formData,
                    brandVoice: { ...formData.brandVoice, personality: e.target.value }
                  })}
                  placeholder={language === 'pl' ? 'np. Ciepły, profesjonalny, pomocny' : 'e.g. Warm, professional, helpful'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Tone of Voice */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Ton komunikacji' : 'Tone of Voice'}
                </label>
                <input
                  type="text"
                  value={formData.brandVoice.toneOfVoice}
                  onChange={(e) => setFormData({
                    ...formData,
                    brandVoice: { ...formData.brandVoice, toneOfVoice: e.target.value }
                  })}
                  placeholder={language === 'pl' ? 'np. Formalny ale przystępny, energetyczny' : 'e.g. Formal but approachable, energetic'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Target Audience */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Grupa docelowa' : 'Target Audience'}
                </label>
                <input
                  type="text"
                  value={formData.brandVoice.targetAudience}
                  onChange={(e) => setFormData({
                    ...formData,
                    brandVoice: { ...formData.brandVoice, targetAudience: e.target.value }
                  })}
                  placeholder={language === 'pl' ? 'np. Founderzy SaaS, CMO, marketing managers' : 'e.g. SaaS Founders, CMO, marketing managers'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Do Say Examples */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Mówimy (przykłady)' : 'Do Say (examples)'}
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={doSayInput}
                    onChange={(e) => setDoSayInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addArrayItem('doSayExamples', doSayInput);
                        setDoSayInput('');
                      }
                    }}
                    placeholder={language === 'pl' ? 'np. Rozumiemy Twoje wyzwanie' : 'e.g. We understand your challenge'}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Button
                    onClick={() => {
                      addArrayItem('doSayExamples', doSayInput);
                      setDoSayInput('');
                    }}
                    variant="outline"
                  >
                    {language === 'pl' ? 'Dodaj' : 'Add'}
                  </Button>
                </div>
                {formData.brandVoice.doSayExamples.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.brandVoice.doSayExamples.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                      >
                        {item}
                        <button
                          onClick={() => removeArrayItem('doSayExamples', index)}
                          className="hover:text-green-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Don't Say Examples */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Nie mówimy (przykłady)' : 'Don\'t Say (examples)'}
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={dontSayInput}
                    onChange={(e) => setDontSayInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addArrayItem('dontSayExamples', dontSayInput);
                        setDontSayInput('');
                      }
                    }}
                    placeholder={language === 'pl' ? 'np. Najlepsi na rynku' : 'e.g. Best on the market'}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Button
                    onClick={() => {
                      addArrayItem('dontSayExamples', dontSayInput);
                      setDontSayInput('');
                    }}
                    variant="outline"
                  >
                    {language === 'pl' ? 'Dodaj' : 'Add'}
                  </Button>
                </div>
                {formData.brandVoice.dontSayExamples.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.brandVoice.dontSayExamples.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                      >
                        {item}
                        <button
                          onClick={() => removeArrayItem('dontSayExamples', index)}
                          className="hover:text-red-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Keywords */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Kluczowe słowa' : 'Keywords'}
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addArrayItem('keywords', keywordInput);
                        setKeywordInput('');
                      }
                    }}
                    placeholder={language === 'pl' ? 'np. autentyczność' : 'e.g. authenticity'}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Button
                    onClick={() => {
                      addArrayItem('keywords', keywordInput);
                      setKeywordInput('');
                    }}
                    variant="outline"
                  >
                    {language === 'pl' ? 'Dodaj' : 'Add'}
                  </Button>
                </div>
                {formData.brandVoice.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.brandVoice.keywords.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm"
                      >
                        {item}
                        <button
                          onClick={() => removeArrayItem('keywords', index)}
                          className="hover:text-indigo-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Forbidden Words */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Zabronione słowa' : 'Forbidden Words'}
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={forbiddenWordInput}
                    onChange={(e) => setForbiddenWordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addArrayItem('forbiddenWords', forbiddenWordInput);
                        setForbiddenWordInput('');
                      }
                    }}
                    placeholder={language === 'pl' ? 'np. tani' : 'e.g. cheap'}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Button
                    onClick={() => {
                      addArrayItem('forbiddenWords', forbiddenWordInput);
                      setForbiddenWordInput('');
                    }}
                    variant="outline"
                  >
                    {language === 'pl' ? 'Dodaj' : 'Add'}
                  </Button>
                </div>
                {formData.brandVoice.forbiddenWords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.brandVoice.forbiddenWords.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
                      >
                        {item}
                        <button
                          onClick={() => removeArrayItem('forbiddenWords', index)}
                          className="hover:text-orange-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Visual Notes */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki wizualne' : 'Visual Notes'}
                </label>
                <textarea
                  value={formData.brandVoice.visualNotes}
                  onChange={(e) => setFormData({
                    ...formData,
                    brandVoice: { ...formData.brandVoice, visualNotes: e.target.value }
                  })}
                  placeholder={language === 'pl' ? 'np. Ciepłe kolory, naturalne światło, real people - no stock feel' : 'e.g. Warm colors, natural light, real people - no stock feel'}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>
            </div>
          )}

          {/* Brandbook/Guidelines Tab */}
          {activeTab === 'guidelines' && (
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mb-6">
                <p className="text-sm text-blue-900">
                  {language === 'pl'
                    ? '📘 Brandbook to przewodnik po Twojej marce - kolory, fonty, logo, styl komunikacji. Pomoże zespołowi produkcyjnemu zachować spójność.'
                    : '📘 Brandbook is a guide to your brand - colors, fonts, logo, communication style. It will help the production team maintain consistency.'}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-lg">
                  <input
                    type="checkbox"
                    checked={formData.hasBrandbook}
                    onChange={(e) => setFormData({ ...formData, hasBrandbook: e.target.checked })}
                    className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <label className="text-gray-900 flex-1">
                    {language === 'pl' ? 'Mam brandbook / brand guidelines' : 'I have a brandbook / brand guidelines'}
                  </label>
                </div>

                {formData.hasBrandbook && (
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      {language === 'pl' ? 'Link do brandbooka' : 'Brandbook link'}
                    </label>
                    <input
                      type="url"
                      value={formData.brandbookLink}
                      onChange={(e) => setFormData({ ...formData, brandbookLink: e.target.value })}
                      placeholder={language === 'pl' ? 'Link do brandbooka (Figma, PDF, Google Drive...)' : 'Brandbook link (Figma, PDF, Google Drive...)'}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      {language === 'pl'
                        ? '💡 Możesz podać link do Figmy, PDF, Google Drive lub innego miejsca gdzie znajduje się Twój brandbook'
                        : '💡 You can provide a link to Figma, PDF, Google Drive or any other place where your brandbook is stored'}
                    </p>
                  </div>
                )}

                {!formData.hasBrandbook && (
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-700">
                      {language === 'pl'
                        ? '✓ Nie masz brandbooka? Nie martw się - pomożemy Ci zdefiniować styl dla Twojego brandu w sekcji Brand Voice.'
                        : '✓ Don\'t have a brandbook? No worries - we\'ll help you define the style for your brand in the Brand Voice section.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {activeTab === 'basic' && (
              <span>
                {language === 'pl' 
                  ? 'Uzupełnij podstawowe informacje (Brand Voice i Brandbook są opcjonalne)'
                  : 'Fill in basic information (Brand Voice and Brandbook are optional)'}
              </span>
            )}
            {activeTab === 'voice' && (
              <span>
                {language === 'pl'
                  ? 'Brand Voice jest opcjonalny, możesz dodać później'
                  : 'Brand Voice is optional, you can add it later'}
              </span>
            )}
            {activeTab === 'guidelines' && (
              <span>
                {language === 'pl'
                  ? 'Brandbook jest opcjonalny, możesz dodać później'
                  : 'Brandbook is optional, you can add it later'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleClose}
              variant="outline"
            >
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            <Button
              onClick={handleSave}
              variant="primary"
            >
              {language === 'pl' ? 'Dodaj brand' : 'Add Brand'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
