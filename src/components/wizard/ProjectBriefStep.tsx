import { AlertCircle, CheckCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';

export type ProjectBriefData = {
  projectGoal: string;
  targetAudience: string;
  keyMessages: string[];
  visualStyle: string;
  formatDuration: string;
  formatAspectRatio: string;
  formatResolution: string;
  distributionChannels: string[];
  clientNotes: string;
};

type ProjectBriefStepProps = {
  data: ProjectBriefData;
  onChange: (data: Partial<ProjectBriefData>) => void;
};

const DISTRIBUTION_OPTIONS = [
  'YouTube',
  'LinkedIn',
  'Facebook',
  'Instagram',
  'TikTok',
  'Twitter / X',
  'Website / Landing Page',
  'Email Marketing',
  'Paid Ads',
  'Internal Communication',
  'Trade Shows / Events',
  'TV / Broadcasting',
];

const ASPECT_RATIO_OPTIONS = [
  { value: '16:9', label: '16:9 (Landscape)', desc: 'YouTube, TV, prezentacje' },
  { value: '9:16', label: '9:16 (Portrait)', desc: 'Stories, Reels, TikTok' },
  { value: '1:1', label: '1:1 (Square)', desc: 'Instagram Feed, Facebook' },
  { value: '4:5', label: '4:5 (Vertical)', desc: 'Instagram Feed (optimized)' },
];

const RESOLUTION_OPTIONS = [
  { value: '4K', label: '4K (3840×2160)', desc: 'Najwyższa jakość' },
  { value: 'FHD', label: 'Full HD (1920×1080)', desc: 'Standard' },
  { value: 'HD', label: 'HD (1280×720)', desc: 'Social media' },
];

export function ProjectBriefStep({ data, onChange }: ProjectBriefStepProps) {
  const [keyMessageInput, setKeyMessageInput] = useState('');

  // Calculate completeness
  const getCompleteness = () => {
    let score = 0;
    let total = 0;

    // Required fields (60 points)
    total += 60;
    if (data.projectGoal && data.projectGoal.length >= 50) score += 20;
    else if (data.projectGoal && data.projectGoal.length >= 20) score += 10;
    
    if (data.targetAudience && data.targetAudience.length >= 30) score += 20;
    else if (data.targetAudience && data.targetAudience.length >= 10) score += 10;
    
    if (data.keyMessages && data.keyMessages.length >= 2) score += 20;
    else if (data.keyMessages && data.keyMessages.length >= 1) score += 10;

    // Optional but recommended (40 points)
    total += 40;
    if (data.distributionChannels && data.distributionChannels.length > 0) score += 10;
    if (data.formatDuration) score += 10;
    if (data.formatAspectRatio) score += 10;
    if (data.formatResolution) score += 10;

    return Math.round((score / total) * 100);
  };

  const completeness = getCompleteness();
  const isMinimal = completeness >= 60; // Minimum to proceed
  const isGood = completeness >= 80;
  const isPerfect = completeness === 100;

  const addKeyMessage = () => {
    if (keyMessageInput.trim()) {
      onChange({
        keyMessages: [...(data.keyMessages || []), keyMessageInput.trim()],
      });
      setKeyMessageInput('');
    }
  };

  const removeKeyMessage = (index: number) => {
    const updated = [...(data.keyMessages || [])];
    updated.splice(index, 1);
    onChange({ keyMessages: updated });
  };

  const toggleDistributionChannel = (channel: string) => {
    const current = data.distributionChannels || [];
    if (current.includes(channel)) {
      onChange({ distributionChannels: current.filter(c => c !== channel) });
    } else {
      onChange({ distributionChannels: [...current, channel] });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Brief projektu <span className="text-sm font-normal text-gray-500">(opcjonalny)</span></h2>
        <p className="text-gray-600">
          Opowiedz nam o swoim projekcie. Im więcej informacji, tym lepiej dobierzemy ekipę i styl realizacji.
        </p>
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <strong>Możesz pominąć ten krok</strong> - briefu możesz dopracować później lub zamówić konsultację z producentem.
          </p>
        </div>
      </div>

      {/* Completeness Bar - STICKY */}
      <div className="sticky top-0 z-10 bg-white rounded-lg border-2 border-gray-200 p-4 shadow-md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Kompletność briefu</span>
          <span className={`text-sm font-bold ${
            isPerfect ? 'text-green-600' :
            isGood ? 'text-blue-600' :
            isMinimal ? 'text-orange-600' :
            'text-red-600'
          }`}>
            {completeness}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              isPerfect ? 'bg-green-600' :
              isGood ? 'bg-blue-600' :
              isMinimal ? 'bg-orange-600' :
              'bg-red-600'
            }`}
            style={{ width: `${completeness}%` }}
          />
        </div>
        {!isMinimal && (
          <p className="text-xs text-gray-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Możesz pominąć ten krok - briefu dopracujemy później
          </p>
        )}
        {isMinimal && !isGood && (
          <p className="text-xs text-orange-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Brief jest minimalny - rozważ uzupełnienie dla lepszych rezultatów
          </p>
        )}
        {isGood && !isPerfect && (
          <p className="text-xs text-blue-600 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Dobry brief! Możesz dodać więcej detali dla idealnego dopasowania
          </p>
        )}
        {isPerfect && (
          <p className="text-xs text-green-600 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Perfekcyjny brief! Mamy wszystko czego potrzebujemy
          </p>
        )}
      </div>

      {/* Required Fields */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 bg-orange-600 text-white rounded-full text-xs">!</span>
          Pola wymagane
        </h3>

        {/* Project Goal */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-900 mb-2">
            1. Cel projektu <span className="text-red-600">*</span>
          </label>
          <p className="text-xs text-gray-600 mb-2">
            Co ten film ma dla Ciebie zrobić? (np. zwiększyć sprzedaż, podnieść świadomość marki, wyjaśnić działanie produktu)
          </p>
          <textarea
            value={data.projectGoal}
            onChange={(e) => onChange({ projectGoal: e.target.value })}
            placeholder="Np. Zwiększyć konwersję na landing page o 30% poprzez pokazanie realnych korzyści produktu w przystępny sposób..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all resize-none"
            rows={4}
          />
          <div className="flex items-center justify-between mt-1">
            <span className={`text-xs ${
              data.projectGoal.length >= 50 ? 'text-green-600' :
              data.projectGoal.length >= 20 ? 'text-orange-600' :
              'text-gray-400'
            }`}>
              {data.projectGoal.length} znaków
              {data.projectGoal.length < 50 && ` (zalecane min. 50)`}
            </span>
            {data.projectGoal.length >= 50 && (
              <CheckCircle className="w-4 h-4 text-green-600" />
            )}
          </div>
        </div>

        {/* Target Audience */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-900 mb-2">
            2. Dla kogo jest ten film? <span className="text-red-600">*</span>
          </label>
          <p className="text-xs text-gray-600 mb-2">
            Opisz grupę docelową: wiek, branża, rola, poziom świadomości produktu/marki itp.
          </p>
          <textarea
            value={data.targetAudience}
            onChange={(e) => onChange({ targetAudience: e.target.value })}
            placeholder="Np. Przedsiębiorcy IT w wieku 30-50 lat, którzy szukają narzędzi do automatyzacji procesów. Średnio zaawansowani technicznie..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all resize-none"
            rows={4}
          />
          <div className="flex items-center justify-between mt-1">
            <span className={`text-xs ${
              data.targetAudience.length >= 30 ? 'text-green-600' :
              data.targetAudience.length >= 10 ? 'text-orange-600' :
              'text-gray-400'
            }`}>
              {data.targetAudience.length} znaków
              {data.targetAudience.length < 30 && ` (zalecane min. 30)`}
            </span>
            {data.targetAudience.length >= 30 && (
              <CheckCircle className="w-4 h-4 text-green-600" />
            )}
          </div>
        </div>

        {/* Key Messages */}
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            3. Kluczowe przekazy <span className="text-red-600">*</span>
          </label>
          <p className="text-xs text-gray-600 mb-2">
            Jakie 2-5 najważniejszych rzeczy odbiorca ma zapamiętać po obejrzeniu filmu?
          </p>
          
          {/* Existing messages */}
          {data.keyMessages && data.keyMessages.length > 0 && (
            <div className="space-y-2 mb-3">
              {data.keyMessages.map((msg, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white rounded-lg p-3 border border-gray-200">
                  <span className="flex items-center justify-center w-6 h-6 bg-orange-100 text-orange-600 rounded-full text-xs font-bold flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-sm text-gray-900">{msg}</span>
                  <button
                    onClick={() => removeKeyMessage(idx)}
                    className="text-red-600 hover:text-red-700 text-xs px-2 py-1 rounded hover:bg-red-50"
                  >
                    Usuń
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add new message */}
          {(!data.keyMessages || data.keyMessages.length < 5) && (
            <div className="flex gap-2">
              <input
                type="text"
                value={keyMessageInput}
                onChange={(e) => setKeyMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addKeyMessage();
                  }
                }}
                placeholder="Np. Oszczędzasz 10h tygodniowo"
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
              />
              <button
                onClick={addKeyMessage}
                disabled={!keyMessageInput.trim()}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
              >
                Dodaj
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <span className={`text-xs ${
              (data.keyMessages?.length || 0) >= 2 ? 'text-green-600' :
              (data.keyMessages?.length || 0) >= 1 ? 'text-orange-600' :
              'text-gray-400'
            }`}>
              {data.keyMessages?.length || 0} / 2-5 przekazów
            </span>
            {(data.keyMessages?.length || 0) >= 2 && (
              <CheckCircle className="w-4 h-4 text-green-600" />
            )}
          </div>
        </div>
      </div>

      {/* Optional but Recommended Fields */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-600" />
          Opcjonalne (ale zalecane)
        </h3>

        {/* Distribution Channels */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Gdzie będzie publikowany film?
          </label>
          <p className="text-xs text-gray-600 mb-3">
            Wybierz wszystkie kanały dystrybucji (to pomoże dobrać format i styl)
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {DISTRIBUTION_OPTIONS.map((channel) => (
              <button
                key={channel}
                onClick={() => toggleDistributionChannel(channel)}
                className={`px-4 py-2 rounded-lg border-2 transition-all text-sm ${
                  data.distributionChannels?.includes(channel)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                }`}
              >
                {channel}
              </button>
            ))}
          </div>
        </div>

        {/* Format Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Duration */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Długość filmu
            </label>
            <input
              type="text"
              value={data.formatDuration}
              onChange={(e) => onChange({ formatDuration: e.target.value })}
              placeholder="Np. 2:00 lub 1:30-2:00"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            />
          </div>

          {/* Aspect Ratio */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Proporcje
            </label>
            <select
              value={data.formatAspectRatio}
              onChange={(e) => onChange({ formatAspectRatio: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            >
              <option value="">Wybierz...</option>
              {ASPECT_RATIO_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {data.formatAspectRatio && (
              <p className="text-xs text-gray-500 mt-1">
                {ASPECT_RATIO_OPTIONS.find(o => o.value === data.formatAspectRatio)?.desc}
              </p>
            )}
          </div>

          {/* Resolution */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Rozdzielczość
            </label>
            <select
              value={data.formatResolution}
              onChange={(e) => onChange({ formatResolution: e.target.value })}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            >
              <option value="">Wybierz...</option>
              {RESOLUTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {data.formatResolution && (
              <p className="text-xs text-gray-500 mt-1">
                {RESOLUTION_OPTIONS.find(o => o.value === data.formatResolution)?.desc}
              </p>
            )}
          </div>
        </div>

        {/* Visual Style */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Styl wizualny (opis lub linki do referencji)
          </label>
          <p className="text-xs text-gray-600 mb-2">
            Możesz opisać preferowany styl lub wkleić linki do filmów referencyjnych
          </p>
          <textarea
            value={data.visualStyle}
            onChange={(e) => onChange({ visualStyle: e.target.value })}
            placeholder="Np. Minimalistyczny styl Apple, dynamiczne ujęcia, ciepłe kolory. Referencje: https://..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none"
            rows={3}
          />
        </div>

        {/* Client Notes */}
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Dodatkowe uwagi
          </label>
          <p className="text-xs text-gray-600 mb-2">
            Wszystko co jeszcze powinniśmy wiedzieć
          </p>
          <textarea
            value={data.clientNotes}
            onChange={(e) => onChange({ clientNotes: e.target.value })}
            placeholder="Np. Mamy już nagrany voice-over, potrzebujemy tylko montażu z materiałami stock..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none"
            rows={3}
          />
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <p className="text-sm text-indigo-900">
          <strong>💡 Podpowiedź:</strong> Im bardziej szczegółowy brief, tym lepiej dobrany zespół i mniej pytań w trakcie projektu. 
          Jeśli potrzebujesz pomocy w doprecyzowaniu briefu, oferujemy <strong>płatną konsultację z producentem</strong> (30-120 min).
        </p>
      </div>
    </div>
  );
}