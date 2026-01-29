import { useState } from 'react';
import { X, Building2, Globe, FileText, MessageSquare, Users, CheckCircle, XCircle, Tag, AlertCircle } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { Brand, BrandVoice } from '../../types/userProfile';
import { toast } from 'sonner';

type CreateBrandModalProps = {
  brand?: Brand; // If provided, we're editing
  onClose: () => void;
};

type Step = 'basics' | 'voice';

export function CreateBrandModal({ brand, onClose }: CreateBrandModalProps) {
  const { currentUser, addBrand, updateBrand } = useUser();
  const { t, language } = useI18n();
  const isEditing = !!brand;

  const [step, setStep] = useState<Step>('basics');
  
  // Form state - Basics
  const [name, setName] = useState(brand?.name || '');
  const [companyName, setCompanyName] = useState(brand?.companyName || '');
  const [websiteUrl, setWebsiteUrl] = useState(brand?.websiteUrl || '');
  const [logoUrl, setLogoUrl] = useState(brand?.logoUrl || '');
  const [productsShortDesc, setProductsShortDesc] = useState(brand?.productsShortDesc || '');

  // Form state - Brand Voice
  const [essence, setEssence] = useState(brand?.brandVoice.essence || '');
  const [personality, setPersonality] = useState(brand?.brandVoice.personality || '');
  const [toneOfVoice, setToneOfVoice] = useState(brand?.brandVoice.toneOfVoice || '');
  const [targetAudience, setTargetAudience] = useState(brand?.brandVoice.targetAudience || '');
  const [doSayExamples, setDoSayExamples] = useState<string[]>(brand?.brandVoice.doSayExamples || ['']);
  const [dontSayExamples, setDontSayExamples] = useState<string[]>(brand?.brandVoice.dontSayExamples || ['']);
  const [keywords, setKeywords] = useState<string[]>(brand?.brandVoice.keywords || []);
  const [forbiddenWords, setForbiddenWords] = useState<string[]>(brand?.brandVoice.forbiddenWords || []);
  const [visualNotes, setVisualNotes] = useState(brand?.brandVoice.visualNotes || '');
  
  const [keywordsInput, setKeywordsInput] = useState('');
  const [forbiddenWordsInput, setForbiddenWordsInput] = useState('');

  const handleSave = () => {
    if (!name.trim()) {
      toast.error(language === 'pl' ? 'Podaj nazwę marki' : 'Enter brand name');
      return;
    }

    if (!essence.trim()) {
      toast.error(language === 'pl' ? 'Podaj esencję marki' : 'Enter brand essence');
      return;
    }

    const brandVoice: BrandVoice = {
      essence: essence.trim(),
      personality: personality.trim(),
      toneOfVoice: toneOfVoice.trim(),
      targetAudience: targetAudience.trim(),
      doSayExamples: doSayExamples.filter(s => s.trim()),
      dontSayExamples: dontSayExamples.filter(s => s.trim()),
      keywords: keywords.filter(k => k.trim()),
      forbiddenWords: forbiddenWords.filter(w => w.trim()),
      visualNotes: visualNotes.trim(),
    };

    if (isEditing && brand) {
      updateBrand(brand.id, {
        name: name.trim(),
        companyName: companyName.trim() || undefined,
        websiteUrl: websiteUrl.trim() || undefined,
        logoUrl: logoUrl.trim() || undefined,
        productsShortDesc: productsShortDesc.trim() || undefined,
        brandVoice,
      });
      toast.success(t('msg.success'));
    } else {
      const newBrand: Brand = {
        id: `brand-${Date.now()}`,
        ownerUserId: currentUser!.id,
        name: name.trim(),
        companyName: companyName.trim() || undefined,
        websiteUrl: websiteUrl.trim() || undefined,
        logoUrl: logoUrl.trim() || undefined,
        productsShortDesc: productsShortDesc.trim() || undefined,
        brandVoice,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      addBrand(newBrand);
      toast.success(language === 'pl' ? 'Marka dodana!' : 'Brand added!');
    }

    onClose();
  };

  const addDoSayExample = () => {
    setDoSayExamples([...doSayExamples, '']);
  };

  const updateDoSayExample = (index: number, value: string) => {
    const updated = [...doSayExamples];
    updated[index] = value;
    setDoSayExamples(updated);
  };

  const removeDoSayExample = (index: number) => {
    setDoSayExamples(doSayExamples.filter((_, i) => i !== index));
  };

  const addDontSayExample = () => {
    setDontSayExamples([...dontSayExamples, '']);
  };

  const updateDontSayExample = (index: number, value: string) => {
    const updated = [...dontSayExamples];
    updated[index] = value;
    setDontSayExamples(updated);
  };

  const removeDontSayExample = (index: number) => {
    setDontSayExamples(dontSayExamples.filter((_, i) => i !== index));
  };

  const addKeyword = () => {
    if (keywordsInput.trim()) {
      setKeywords([...keywords, keywordsInput.trim()]);
      setKeywordsInput('');
    }
  };

  const removeKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const addForbiddenWord = () => {
    if (forbiddenWordsInput.trim()) {
      setForbiddenWords([...forbiddenWords, forbiddenWordsInput.trim()]);
      setForbiddenWordsInput('');
    }
  };

  const removeForbiddenWord = (index: number) => {
    setForbiddenWords(forbiddenWords.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl text-gray-900">
            {isEditing
              ? language === 'pl' ? 'Edytuj markę' : 'Edit brand'
              : language === 'pl' ? 'Dodaj markę' : 'Add brand'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Step Indicators */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setStep('basics')}
            className={`flex-1 py-3 px-6 text-sm ${
              step === 'basics'
                ? 'border-b-2 border-red-600 text-red-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Building2 className="w-4 h-4" />
              <span>{language === 'pl' ? '1. Podstawy' : '1. Basics'}</span>
            </div>
          </button>
          <button
            onClick={() => setStep('voice')}
            className={`flex-1 py-3 px-6 text-sm ${
              step === 'voice'
                ? 'border-b-2 border-red-600 text-red-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span>{language === 'pl' ? '2. Brand Voice' : '2. Brand Voice'}</span>
            </div>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'basics' && (
            <div className="space-y-4">
              {/* Brand Name */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Nazwa marki' : 'Brand name'} *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Nike, Apple, Coca-Cola"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Company Name */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Nazwa firmy' : 'Company name'}
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., Nike Inc., Apple Inc."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Website */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Strona internetowa' : 'Website'}
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Logo URL */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'URL logo' : 'Logo URL'}
                </label>
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Products/Services Description */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Czym się zajmujemy?' : 'What do we do?'}
                </label>
                <textarea
                  value={productsShortDesc}
                  onChange={(e) => setProductsShortDesc(e.target.value)}
                  placeholder={language === 'pl'
                    ? 'Krótki opis głównych produktów/usług...'
                    : 'Short description of main products/services...'}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          )}

          {step === 'voice' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                  {language === 'pl'
                    ? '💡 Brand Voice pomoże talentom zrozumieć charakter Twojej marki i tworzyć spójny content'
                    : '💡 Brand Voice helps talents understand your brand character and create consistent content'}
                </p>
              </div>

              {/* Essence */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Esencja marki' : 'Brand essence'} *
                </label>
                <textarea
                  value={essence}
                  onChange={(e) => setEssence(e.target.value)}
                  placeholder={language === 'pl'
                    ? 'O czym jest ta marka w 2-3 zdaniach? Co chcesz przekazać światu?'
                    : 'What is this brand about in 2-3 sentences? What do you want to convey to the world?'}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Personality */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Osobowość marki' : 'Brand personality'}
                </label>
                <input
                  type="text"
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value)}
                  placeholder="e.g., bold, playful, professional, caring..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Tone of Voice */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Ton wypowiedzi' : 'Tone of voice'}
                </label>
                <textarea
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value)}
                  placeholder={language === 'pl'
                    ? 'Formalny czy nieformalny? Energiczny czy spokojny? Jak mówimy do odbiorców?'
                    : 'Formal or informal? Energetic or calm? How do we speak to our audience?'}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Target Audience */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Grupa docelowa' : 'Target audience'}
                </label>
                <textarea
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder={language === 'pl'
                    ? 'Do kogo mówimy? Jaka jest nasza grupa docelowa?'
                    : 'Who are we speaking to? What is our target audience?'}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Do Say Examples */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  {language === 'pl' ? 'Przykłady komunikatów DO' : 'DO say examples'}
                </label>
                <div className="space-y-2">
                  {doSayExamples.map((example, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={example}
                        onChange={(e) => updateDoSayExample(index, e.target.value)}
                        placeholder={language === 'pl' ? 'Przykładowe zdanie zgodne z marką...' : 'Example message aligned with brand...'}
                        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => removeDoSayExample(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addDoSayExample}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    + {language === 'pl' ? 'Dodaj przykład' : 'Add example'}
                  </button>
                </div>
              </div>

              {/* Don't Say Examples */}
              <div>
                <label className="block text-sm text-gray-700 mb-2 flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-600" />
                  {language === 'pl' ? 'Przykłady komunikatów NIE' : "DON'T say examples"}
                </label>
                <div className="space-y-2">
                  {dontSayExamples.map((example, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={example}
                        onChange={(e) => updateDontSayExample(index, e.target.value)}
                        placeholder={language === 'pl' ? 'Przykład tego, czego NIE mówić...' : "Example of what NOT to say..."}
                        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => removeDontSayExample(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addDontSayExample}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    + {language === 'pl' ? 'Dodaj przykład' : 'Add example'}
                  </button>
                </div>
              </div>

              {/* Keywords */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Słowa-klucze (preferowane)' : 'Keywords (preferred)'}
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={keywordsInput}
                    onChange={(e) => setKeywordsInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                    placeholder={language === 'pl' ? 'Dodaj słowo...' : 'Add keyword...'}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  <button
                    onClick={addKeyword}
                    className="px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    {language === 'pl' ? 'Dodaj' : 'Add'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                    >
                      {keyword}
                      <button onClick={() => removeKeyword(index)} className="hover:text-green-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Forbidden Words */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Słowa zakazane' : 'Forbidden words'}
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={forbiddenWordsInput}
                    onChange={(e) => setForbiddenWordsInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addForbiddenWord())}
                    placeholder={language === 'pl' ? 'Dodaj słowo...' : 'Add word...'}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  <button
                    onClick={addForbiddenWord}
                    className="px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    {language === 'pl' ? 'Dodaj' : 'Add'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {forbiddenWords.map((word, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                    >
                      {word}
                      <button onClick={() => removeForbiddenWord(index)} className="hover:text-red-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Visual Notes */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki wizualne' : 'Visual notes'}
                </label>
                <textarea
                  value={visualNotes}
                  onChange={(e) => setVisualNotes(e.target.value)}
                  placeholder={language === 'pl'
                    ? 'Ogólne wskazówki dotyczące stylu wizualnego (np. ciemne, filmowe, zero stockowości)...'
                    : 'General visual style guidance (e.g., dark, cinematic, no stock feel)...'}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </button>
          <div className="flex gap-3">
            {step === 'voice' && (
              <button
                onClick={() => setStep('basics')}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {language === 'pl' ? 'Wstecz' : 'Back'}
              </button>
            )}
            {step === 'basics' ? (
              <button
                onClick={() => setStep('voice')}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                {language === 'pl' ? 'Dalej' : 'Next'}
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                {isEditing ? (language === 'pl' ? 'Zapisz' : 'Save') : (language === 'pl' ? 'Dalej' : 'Next')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}