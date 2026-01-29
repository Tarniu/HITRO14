import { useState } from 'react';
import { Film, Camera, Video, Sparkles, Check, Info, DollarSign, Zap, Heart, User, TrendingUp } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

type VideoReference = {
  id: string;
  thumbnail: string;
  title: string;
  tags: string[];
};

type ShootingStyle = 'stable' | 'dynamic' | 'macro' | 'people' | 'minimal';
type LensType = 'spherical' | 'anamorphic' | 'advisor';
type CameraLevel = 'pro' | 'cine' | 'advisor';

export type VisualStyleData = {
  selectedReferences: string[];
  customReferenceLinks: string[];
  shootingStyles: ShootingStyle[];
  lensType: LensType;
  cameraLevel: CameraLevel;
};

type VisualStyleConfiguratorProps = {
  value: VisualStyleData;
  onChange: (data: VisualStyleData) => void;
};

export function VisualStyleConfigurator({ value, onChange }: VisualStyleConfiguratorProps) {
  const { language } = useI18n();
  const [customLink, setCustomLink] = useState('');

  // Video references gallery
  const videoReferences: VideoReference[] = [
    {
      id: 'ref-1',
      thumbnail: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=400',
      title: language === 'pl' ? 'Cinematic SaaS Explainer' : 'Cinematic SaaS Explainer',
      tags: ['Explainer', 'Premium', 'Cinematic']
    },
    {
      id: 'ref-2',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
      title: language === 'pl' ? 'Product-Led Demo' : 'Product-Led Demo',
      tags: ['Demo', 'Product', 'Clear']
    },
    {
      id: 'ref-3',
      thumbnail: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=400',
      title: language === 'pl' ? 'Founder Story' : 'Founder Story',
      tags: ['Interview', 'Authentic', 'Personal']
    },
    {
      id: 'ref-4',
      thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      title: language === 'pl' ? 'Customer Case Study' : 'Customer Case Study',
      tags: ['Case Study', 'B2B', 'Trust']
    }
  ];

  // Shooting styles
  const shootingStyleOptions = [
    {
      id: 'stable' as ShootingStyle,
      icon: Camera,
      title: language === 'pl' ? 'Spokojne, stabilne kadry' : 'Calm, stable shots',
      description: language === 'pl' ? 'Statyczna kamera, profesjonalny wygląd' : 'Static camera, professional look'
    },
    {
      id: 'dynamic' as ShootingStyle,
      icon: Zap,
      title: language === 'pl' ? 'Dynamiczne ruchy kamery' : 'Dynamic camera movement',
      description: language === 'pl' ? 'Gimbal, slider - energetyczne ujęcia' : 'Gimbal, slider - energetic shots'
    },
    {
      id: 'macro' as ShootingStyle,
      icon: Sparkles,
      title: language === 'pl' ? 'Dużo detali produktu' : 'Lots of product details',
      description: language === 'pl' ? 'Macro, close-up na detale' : 'Macro, close-up on details'
    },
    {
      id: 'people' as ShootingStyle,
      icon: Heart,
      title: language === 'pl' ? 'Więcej ludzi / emocji' : 'More people / emotions',
      description: language === 'pl' ? 'Fokus na zespół, klientów' : 'Focus on team, customers'
    },
    {
      id: 'minimal' as ShootingStyle,
      icon: Film,
      title: language === 'pl' ? 'Minimalistycznie, czysto' : 'Minimalistic, clean',
      description: language === 'pl' ? 'Prosty, jasny przekaz' : 'Simple, clear message'
    }
  ];

  const toggleReference = (refId: string) => {
    const selected = value.selectedReferences.includes(refId);
    onChange({
      ...value,
      selectedReferences: selected
        ? value.selectedReferences.filter(id => id !== refId)
        : [...value.selectedReferences, refId]
    });
  };

  const addCustomLink = () => {
    if (customLink.trim()) {
      onChange({
        ...value,
        customReferenceLinks: [...value.customReferenceLinks, customLink.trim()]
      });
      setCustomLink('');
    }
  };

  const removeCustomLink = (index: number) => {
    onChange({
      ...value,
      customReferenceLinks: value.customReferenceLinks.filter((_, i) => i !== index)
    });
  };

  const toggleShootingStyle = (style: ShootingStyle) => {
    const hasStyle = value.shootingStyles.includes(style);
    onChange({
      ...value,
      shootingStyles: hasStyle
        ? value.shootingStyles.filter(s => s !== style)
        : [...value.shootingStyles, style]
    });
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: Video References */}
      <div>
        <h3 className="text-xl text-gray-900 mb-2">
          {language === 'pl' ? '🎬 Referencje video' : '🎬 Video references'}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl' 
            ? 'Wybierz 1-3 filmy, które są bliskie Twojemu gustowi'
            : 'Select 1-3 videos that match your taste'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {videoReferences.map((ref) => {
            const isSelected = value.selectedReferences.includes(ref.id);
            return (
              <button
                key={ref.id}
                onClick={() => toggleReference(ref.id)}
                className={`relative group rounded-xl overflow-hidden border-3 transition-all ${
                  isSelected
                    ? 'border-indigo-600 shadow-lg'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <img 
                  src={ref.thumbnail} 
                  alt={ref.title}
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                
                {isSelected && (
                  <div className="absolute top-2 right-2 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white text-sm mb-2">{ref.title}</p>
                  <div className="flex flex-wrap gap-1">
                    {ref.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 bg-white/20 backdrop-blur text-white text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom reference links */}
        <div className="p-4 bg-gray-50 rounded-xl">
          <p className="text-sm text-gray-700 mb-3">
            {language === 'pl' 
              ? '🔗 Dodaj własne referencje (YouTube/Vimeo)'
              : '🔗 Add your own references (YouTube/Vimeo)'}
          </p>
          <div className="flex gap-2 mb-3">
            <input
              type="url"
              value={customLink}
              onChange={(e) => setCustomLink(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
            />
            <button
              onClick={addCustomLink}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {language === 'pl' ? 'Dodaj' : 'Add'}
            </button>
          </div>

          {value.customReferenceLinks.length > 0 && (
            <div className="space-y-2">
              {value.customReferenceLinks.map((link, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-white rounded-lg">
                  <Video className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-sm text-gray-700 flex-1 truncate">{link}</span>
                  <button
                    onClick={() => removeCustomLink(index)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: Shooting Styles */}
      <div>
        <h3 className="text-xl text-gray-900 mb-2">
          {language === 'pl' ? '📹 Ujęcia & sposób filmowania' : '📹 Shots & filming style'}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl' 
            ? 'Wybierz preferowane style filmowania (możesz wybrać kilka)'
            : 'Select preferred filming styles (you can choose multiple)'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shootingStyleOptions.map((style) => {
            const Icon = style.icon;
            const isSelected = value.shootingStyles.includes(style.id);
            return (
              <button
                key={style.id}
                onClick={() => toggleShootingStyle(style.id)}
                className={`p-4 border-2 rounded-xl transition-all text-left ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'bg-indigo-600' : 'bg-gray-100'
                  }`}>
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 mb-1">{style.title}</p>
                    <p className="text-xs text-gray-600">{style.description}</p>
                  </div>
                  {isSelected && (
                    <Check className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: Lenses - Educational */}
      <div>
        <h3 className="text-xl text-gray-900 mb-2">
          {language === 'pl' ? '🎥 Obiektywy i look' : '🎥 Lenses and look'}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl' 
            ? 'Wybierz styl obrazu - wpływa na wygląd i cenę'
            : 'Choose image style - affects look and price'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Spherical lenses */}
          <button
            onClick={() => onChange({ ...value, lensType: 'spherical' })}
            className={`p-6 border-3 rounded-xl transition-all text-left ${
              value.lensType === 'spherical'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-green-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h4 className="text-lg text-gray-900">
                    {language === 'pl' ? 'Look klasyczny' : 'Classic look'}
                  </h4>
                  <p className="text-xs text-green-600">
                    {language === 'pl' ? 'Obiektywy sferyczne' : 'Spherical lenses'}
                  </p>
                </div>
              </div>
              {value.lensType === 'spherical' && (
                <Check className="w-6 h-6 text-green-600" />
              )}
            </div>
            
            <p className="text-sm text-gray-700 mb-3">
              {language === 'pl'
                ? 'Naturalna perspektywa, mniejsze koszty, świetne do większości projektów SaaS.'
                : 'Natural perspective, lower costs, great for most SaaS projects.'}
            </p>

            <div className="flex items-center gap-2 p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-4 h-4 text-green-700" />
              <span className="text-xs text-green-700">
                {language === 'pl' ? 'Opcja standardowa (bez dopłaty)' : 'Standard option (no extra cost)'}
              </span>
            </div>
          </button>

          {/* Anamorphic lenses */}
          <button
            onClick={() => onChange({ ...value, lensType: 'anamorphic' })}
            className={`p-6 border-3 rounded-xl transition-all text-left ${
              value.lensType === 'anamorphic'
                ? 'border-purple-500 bg-purple-50'
                : 'border-gray-200 hover:border-purple-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h4 className="text-lg text-gray-900">
                    {language === 'pl' ? 'Look filmowy' : 'Cinematic look'}
                  </h4>
                  <p className="text-xs text-purple-600">
                    {language === 'pl' ? 'Anamorfiki' : 'Anamorphic'}
                  </p>
                </div>
              </div>
              {value.lensType === 'anamorphic' && (
                <Check className="w-6 h-6 text-purple-600" />
              )}
            </div>
            
            <p className="text-sm text-gray-700 mb-3">
              {language === 'pl'
                ? 'Szerszy obraz, charakterystyczne flary, bardziej "kinowo" – idealne do mocno wizerunkowych ujęć.'
                : 'Wider image, characteristic flares, more "cinematic" – ideal for brand-focused shots.'}
            </p>

            <div className="flex items-center gap-2 p-2 bg-purple-100 rounded-lg">
              <DollarSign className="w-4 h-4 text-purple-700" />
              <DollarSign className="w-4 h-4 text-purple-700" />
              <span className="text-xs text-purple-700">
                {language === 'pl' ? 'Wyższy koszt – więcej sprzętu i pracy' : 'Higher cost – more equipment and work'}
              </span>
            </div>
          </button>
        </div>

        {/* Advisor option for lenses */}
        <button
          onClick={() => onChange({ ...value, lensType: 'advisor' })}
          className={`w-full p-4 border-2 rounded-xl transition-all text-left ${
            value.lensType === 'advisor'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                {language === 'pl' 
                  ? '💡 Nie znam się na obiektywach – doradźcie mi na podstawie budżetu i celu'
                  : '💡 I don\'t know about lenses – advise me based on budget and goal'}
              </p>
            </div>
            {value.lensType === 'advisor' && (
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
            )}
          </div>
        </button>
      </div>

      {/* SECTION 4: Camera Level */}
      <div>
        <h3 className="text-xl text-gray-900 mb-2">
          {language === 'pl' ? '📷 Kamera & poziom produkcji' : '📷 Camera & production level'}
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl' 
            ? 'Wybierz poziom sprzętu - wpływa na jakość i cenę'
            : 'Choose equipment level - affects quality and price'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Standard Pro */}
          <button
            onClick={() => onChange({ ...value, cameraLevel: 'pro' })}
            className={`p-6 border-3 rounded-xl transition-all text-left ${
              value.cameraLevel === 'pro'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-lg text-gray-900">Standard Pro</h4>
                  <p className="text-xs text-blue-600">
                    {language === 'pl' ? 'Mirrorless / Prosumer' : 'Mirrorless / Prosumer'}
                  </p>
                </div>
              </div>
              {value.cameraLevel === 'pro' && (
                <Check className="w-6 h-6 text-blue-600" />
              )}
            </div>
            
            <p className="text-sm text-gray-700 mb-3">
              {language === 'pl'
                ? 'Bardzo dobra jakość, idealna do explainera na stronę i social media.'
                : 'Very good quality, ideal for explainer on website and social media.'}
            </p>

            <div className="flex items-center gap-1 p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-4 h-4 text-blue-700" />
              <span className="text-xs text-blue-700">
                {language === 'pl' ? 'Optymalna cena' : 'Optimal price'}
              </span>
            </div>
          </button>

          {/* Cine Level */}
          <button
            onClick={() => onChange({ ...value, cameraLevel: 'cine' })}
            className={`p-6 border-3 rounded-xl transition-all text-left ${
              value.cameraLevel === 'cine'
                ? 'border-red-500 bg-red-50'
                : 'border-gray-200 hover:border-red-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                  <Film className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h4 className="text-lg text-gray-900">Cine Level</h4>
                  <p className="text-xs text-red-600">RED / ARRI</p>
                </div>
              </div>
              {value.cameraLevel === 'cine' && (
                <Check className="w-6 h-6 text-red-600" />
              )}
            </div>
            
            <p className="text-sm text-gray-700 mb-3">
              {language === 'pl'
                ? 'Kinowa jakość, większy margines w postprodukcji, większe koszty.'
                : 'Cinema quality, more room in post-production, higher costs.'}
            </p>

            <div className="flex items-center gap-1 p-2 bg-red-100 rounded-lg">
              <DollarSign className="w-4 h-4 text-red-700" />
              <DollarSign className="w-4 h-4 text-red-700" />
              <DollarSign className="w-4 h-4 text-red-700" />
              <span className="text-xs text-red-700">
                {language === 'pl' ? 'Premium cena' : 'Premium price'}
              </span>
            </div>
          </button>
        </div>

        {/* Advisor option for camera */}
        <button
          onClick={() => onChange({ ...value, cameraLevel: 'advisor' })}
          className={`w-full p-4 border-2 rounded-xl transition-all text-left ${
            value.cameraLevel === 'advisor'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                {language === 'pl' 
                  ? '💡 Nie znam się na sprzęcie – wybierzcie za mnie najlepszą opcję'
                  : '💡 I don\'t know about equipment – choose the best option for me'}
              </p>
            </div>
            {value.cameraLevel === 'advisor' && (
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
            )}
          </div>
        </button>
      </div>

      {/* Info box */}
      <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
        <p className="text-sm text-blue-900">
          {language === 'pl'
            ? '💡 Wszystkie wybory powyżej to Twoje preferencje, nie twarde wymagania. Przed produkcją omówimy je razem i dopasujemy do Twojego budżetu i celu.'
            : '💡 All choices above are your preferences, not hard requirements. Before production, we\'ll discuss them together and adjust to your budget and goal.'}
        </p>
      </div>
    </div>
  );
}