import { useState } from 'react';
import { InfoTooltip } from '../ui/InfoTooltip';
import { toast } from 'sonner';

type BrandVoiceEditorProps = {
  initialTone?: string;
  initialKeywords?: string[];
  initialTagline?: string;
  initialTargetAudience?: string;
  initialCoreValues?: string[];
  initialBrandColors?: string[];
  language: 'pl' | 'en';
  onSave: (data: {
    tone: string;
    keywords: string[];
    tagline: string;
    targetAudience: string;
    coreValues: string[];
    brandColors: string[];
  }) => void;
  onCancel: () => void;
};

export function BrandVoiceEditor({
  initialTone = '',
  initialKeywords = [],
  initialTagline = '',
  initialTargetAudience = '',
  initialCoreValues = [],
  initialBrandColors = [],
  language,
  onSave,
  onCancel
}: BrandVoiceEditorProps) {
  const [voiceTone, setVoiceTone] = useState(initialTone);
  const [voiceKeywords, setVoiceKeywords] = useState<string[]>(initialKeywords);
  const [newKeyword, setNewKeyword] = useState('');
  const [tagline, setTagline] = useState(initialTagline);
  const [targetAudience, setTargetAudience] = useState(initialTargetAudience);
  const [coreValues, setCoreValues] = useState<string[]>(initialCoreValues);
  const [newCoreValue, setNewCoreValue] = useState('');
  const [brandColors, setBrandColors] = useState<string[]>(initialBrandColors);
  const [newColor, setNewColor] = useState('#000000');

  const handleSave = () => {
    onSave({
      tone: voiceTone,
      keywords: voiceKeywords,
      tagline,
      targetAudience,
      coreValues,
      brandColors
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(language === 'pl' ? 'Skopiowano' : 'Copied');
  };

  return (
    <div className="space-y-6">
      {/* Brand Voice Tone Input */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Ton komunikacji marki' : 'Brand Communication Tone'}
          </label>
          <InfoTooltip
            position="right"
            content={
              language === 'pl' ? (
                <div>
                  <p className="mb-2">Przykłady tonów:</p>
                  <ul className="space-y-1">
                    <li>• <b>Friendly</b> - ciepły (Allegro)</li>
                    <li>• <b>Professional</b> - biznesowy (LinkedIn)</li>
                    <li>• <b>Luxury</b> - ekskluzywny (Rolex)</li>
                    <li>• <b>Playful</b> - zabawny (Innocent)</li>
                    <li>• <b>Casual</b> - luźny (MailChimp)</li>
                  </ul>
                </div>
              ) : (
                <div>
                  <p className="mb-2">Tone examples:</p>
                  <ul className="space-y-1">
                    <li>• <b>Friendly</b> - warm (Allegro)</li>
                    <li>• <b>Professional</b> - business-like (LinkedIn)</li>
                    <li>• <b>Luxury</b> - exclusive (Rolex)</li>
                    <li>• <b>Playful</b> - fun (Innocent)</li>
                    <li>• <b>Casual</b> - relaxed (MailChimp)</li>
                  </ul>
                </div>
              )
            }
          />
        </div>
        <input
          type="text"
          value={voiceTone}
          onChange={(e) => setVoiceTone(e.target.value)}
          placeholder={language === 'pl' ? 'np. Friendly, Professional, Luxury' : 'e.g. Friendly, Professional, Luxury'}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <p className="text-xs text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Wybierz jeden ton, który najlepiej opisuje sposób komunikacji marki' 
            : 'Choose one tone that best describes how your brand communicates'}
        </p>
      </div>

      {/* Brand Voice Keywords Input */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Słowa kluczowe marki' : 'Brand Keywords'}
          </label>
          <InfoTooltip
            position="right"
            content={
              language === 'pl' ? (
                <div>
                  <p className="mb-2">Słowa często używane w treściach</p>
                  <p className="text-xs mb-2">Przykłady:</p>
                  <ul className="text-xs space-y-1">
                    <li>• autentyczność</li>
                    <li>• storytelling</li>
                    <li>• ROI, konwersja</li>
                    <li>• innowacja, jakość</li>
                  </ul>
                </div>
              ) : (
                <div>
                  <p className="mb-2">Words frequently used in content</p>
                  <p className="text-xs mb-2">Examples:</p>
                  <ul className="text-xs space-y-1">
                    <li>• authenticity</li>
                    <li>• storytelling</li>
                    <li>• ROI, conversion</li>
                    <li>• innovation, quality</li>
                  </ul>
                </div>
              )
            }
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && newKeyword.trim()) {
                e.preventDefault();
                setVoiceKeywords([...voiceKeywords, newKeyword.trim()]);
                setNewKeyword('');
              }
            }}
            placeholder={language === 'pl' ? 'np. autentyczność, storytelling, ROI' : 'e.g. authenticity, storytelling, ROI'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            type="button"
            onClick={() => {
              if (newKeyword.trim()) {
                setVoiceKeywords([...voiceKeywords, newKeyword.trim()]);
                setNewKeyword('');
              }
            }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {language === 'pl' ? 'Dodaj' : 'Add'}
          </button>
        </div>
        {voiceKeywords.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {voiceKeywords.map((keyword, i) => (
              <span key={i} className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                {keyword}
                <button
                  type="button"
                  onClick={() => setVoiceKeywords(voiceKeywords.filter((_, idx) => idx !== i))}
                  className="ml-2 text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Naciśnij Enter lub kliknij "Dodaj" aby dodać słowo kluczowe' 
            : 'Press Enter or click "Add" to add a keyword'}
        </p>
      </div>

      {/* Tagline Input */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Tagline / Hasło marki' : 'Brand Tagline / Slogan'}
          </label>
          <InfoTooltip
            position="right"
            content={
              language === 'pl' ? (
                <div>
                  <p className="mb-2">Krótkie hasło marki</p>
                  <p className="text-xs mb-1">Przykłady:</p>
                  <ul className="text-xs space-y-1">
                    <li>• Nike: "Just Do It"</li>
                    <li>• Apple: "Think Different"</li>
                    <li>• L'Oreal: "Because You're Worth It"</li>
                  </ul>
                </div>
              ) : (
                <div>
                  <p className="mb-2">Short brand slogan</p>
                  <p className="text-xs mb-1">Examples:</p>
                  <ul className="text-xs space-y-1">
                    <li>• Nike: "Just Do It"</li>
                    <li>• Apple: "Think Different"</li>
                    <li>• L'Oreal: "Because You're Worth It"</li>
                  </ul>
                </div>
              )
            }
          />
        </div>
        <input
          type="text"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder={language === 'pl' ? 'np. "Robimy filmy, które sprzedają"' : 'e.g. "We make videos that sell"'}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <p className="text-xs text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Krótkie, zapadające w pamięć hasło (5-7 słów)' 
            : 'Short, memorable phrase (5-7 words)'}
        </p>
      </div>

      {/* Target Audience Input */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Grupa docelowa' : 'Target Audience'}
          </label>
          <InfoTooltip
            position="right"
            content={
              language === 'pl' ? (
                <div>
                  <p className="mb-2">Do kogo marka mówi?</p>
                  <p className="text-xs mb-1">Uwzględnij:</p>
                  <ul className="text-xs space-y-1">
                    <li>• <b>Wiek:</b> np. 25-45 lat</li>
                    <li>• <b>Zawód:</b> menedżerowie</li>
                    <li>• <b>Potrzeby:</b> co ich boli</li>
                    <li>• <b>Wartości:</b> co jest ważne</li>
                  </ul>
                  <p className="text-xs mt-2"><b>Przykład:</b> "Właściciele firm 30-50 lat, którzy chcą zwiększyć sprzedaż online"</p>
                </div>
              ) : (
                <div>
                  <p className="mb-2">Who does the brand speak to?</p>
                  <p className="text-xs mb-1">Include:</p>
                  <ul className="text-xs space-y-1">
                    <li>• <b>Age:</b> e.g. 25-45 years</li>
                    <li>• <b>Occupation:</b> managers</li>
                    <li>• <b>Needs:</b> what pains them</li>
                    <li>• <b>Values:</b> what's important</li>
                  </ul>
                  <p className="text-xs mt-2"><b>Example:</b> "Business owners 30-50 who want to increase online sales"</p>
                </div>
              )
            }
          />
        </div>
        <textarea
          value={targetAudience}
          onChange={(e) => setTargetAudience(e.target.value)}
          placeholder={language === 'pl' ? 'np. Właściciele firm 30-50 lat, którzy szukają nowoczesnych rozwiązań marketingowych...' : 'e.g. Business owners aged 30-50 looking for modern marketing solutions...'}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Im bardziej szczegółowo, tym lepiej - pomaga to w tworzeniu trafnych treści' 
            : 'The more detailed, the better - helps create targeted content'}
        </p>
      </div>

      {/* Core Values Input */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Wartości marki' : 'Brand Core Values'}
          </label>
          <InfoTooltip
            position="right"
            content={
              language === 'pl' ? (
                <div>
                  <p className="mb-2">W co wierzy Twoja marka?</p>
                  <p className="text-xs mb-1">Przykłady:</p>
                  <ul className="text-xs space-y-1">
                    <li>• <b>Jakość</b> - najwyższa jakość</li>
                    <li>• <b>Transparentność</b> - uczciwie</li>
                    <li>• <b>Innowacja</b> - rozwój</li>
                    <li>• <b>Zaufanie</b> - relacje</li>
                    <li>• <b>Prostota</b> - zrozumiałe</li>
                  </ul>
                </div>
              ) : (
                <div>
                  <p className="mb-2">What does your brand believe in?</p>
                  <p className="text-xs mb-1">Examples:</p>
                  <ul className="text-xs space-y-1">
                    <li>• <b>Quality</b> - highest quality</li>
                    <li>• <b>Transparency</b> - honestly</li>
                    <li>• <b>Innovation</b> - evolve</li>
                    <li>• <b>Trust</b> - relationships</li>
                    <li>• <b>Simplicity</b> - simple</li>
                  </ul>
                </div>
              )
            }
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newCoreValue}
            onChange={(e) => setNewCoreValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && newCoreValue.trim()) {
                e.preventDefault();
                setCoreValues([...coreValues, newCoreValue.trim()]);
                setNewCoreValue('');
              }
            }}
            placeholder={language === 'pl' ? 'np. Jakość, Transparentność, Innowacja' : 'e.g. Quality, Transparency, Innovation'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            type="button"
            onClick={() => {
              if (newCoreValue.trim()) {
                setCoreValues([...coreValues, newCoreValue.trim()]);
                setNewCoreValue('');
              }
            }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {language === 'pl' ? 'Dodaj' : 'Add'}
          </button>
        </div>
        {coreValues.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {coreValues.map((value, i) => (
              <span key={i} className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                {value}
                <button
                  type="button"
                  onClick={() => setCoreValues(coreValues.filter((_, idx) => idx !== i))}
                  className="ml-2 text-purple-500 hover:text-purple-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Dodaj 3-5 kluczowych wartości, które definiują Twoją markę' 
            : 'Add 3-5 key values that define your brand'}
        </p>
      </div>

      {/* Brand Colors Input */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Kolory marki' : 'Brand Colors'}
          </label>
          <InfoTooltip
            content={
              language === 'pl' ? (
                <div>
                  <p className="font-medium mb-2">Główne kolory Twojej marki</p>
                  <p className="text-xs mb-2">Kolory budują rozpoznawalność i powinny być spójnie używane.</p>
                  <p className="text-xs mb-2">Dodaj kolory w formacie HEX:</p>
                  <ul className="text-xs space-y-1 list-disc list-inside">
                    <li><b>#FF0000</b> - czerwony</li>
                    <li><b>#0000FF</b> - niebieski</li>
                    <li><b>#FFCC00</b> - żółty</li>
                  </ul>
                  <p className="text-xs mt-2">Możesz użyć narzędzia do wyboru koloru lub wkleić kod z brandbooka.</p>
                </div>
              ) : (
                <div>
                  <p className="font-medium mb-2">Your brand's primary colors</p>
                  <p className="text-xs mb-2">Colors build recognition and should be used consistently.</p>
                  <p className="text-xs mb-2">Add colors in HEX format:</p>
                  <ul className="text-xs space-y-1 list-disc list-inside">
                    <li><b>#FF0000</b> - red</li>
                    <li><b>#0000FF</b> - blue</li>
                    <li><b>#FFCC00</b> - yellow</li>
                  </ul>
                  <p className="text-xs mt-2">Use color picker or paste code from your brandbook.</p>
                </div>
              )
            }
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            className="h-10 w-20 border border-gray-300 rounded-lg cursor-pointer"
          />
          <input
            type="text"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            placeholder="#000000"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (newColor.trim() && /^#[0-9A-F]{6}$/i.test(newColor.trim())) {
                setBrandColors([...brandColors, newColor.trim().toUpperCase()]);
                setNewColor('#000000');
              } else {
                toast.error(
                  language === 'pl' 
                    ? 'Nieprawidłowy format koloru (użyj np. #FF0000)' 
                    : 'Invalid color format (use e.g. #FF0000)'
                );
              }
            }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {language === 'pl' ? 'Dodaj' : 'Add'}
          </button>
        </div>
        {brandColors.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {brandColors.map((color, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer hover:scale-110 transition-transform shadow-sm"
                  style={{ backgroundColor: color }}
                  onClick={() => copyToClipboard(color)}
                  title={language === 'pl' ? 'Kliknij aby skopiować' : 'Click to copy'}
                />
                <span className="text-xs text-gray-600 font-mono">{color}</span>
                <button
                  type="button"
                  onClick={() => setBrandColors(brandColors.filter((_, idx) => idx !== i))}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  {language === 'pl' ? 'Usuń' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-500 mt-1">
          {language === 'pl' 
            ? 'Dodaj 2-4 główne kolory marki - możesz użyć selektora lub wpisać kod HEX' 
            : 'Add 2-4 primary brand colors - use picker or enter HEX code'}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {language === 'pl' ? 'Zapisz zmiany' : 'Save changes'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          {language === 'pl' ? 'Anuluj' : 'Cancel'}
        </button>
      </div>
    </div>
  );
}