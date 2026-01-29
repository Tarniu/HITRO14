import { Target, Users, Package, TrendingUp, Brain, MessageSquare, Heart, Globe, Share2, Send } from 'lucide-react';

type GoalStepVisualProps = {
  language: 'pl' | 'en';
  orderData: {
    projectGoal: string;
    targetAudience: string;
    productName: string;
    productDescription: string;
    companyWebsite: string;
    businessGoals: string[];
    businessGoalsOther: string;
    targetAudienceType: string[];
    targetAudienceOther: string;
    gender: string[];
    genderOther: string;
    age: string[];
    messageType: string | null;
    messageTypeOther: string;
    atmosphere: string[];
    atmosphereOther: string;
    distribution: string | null;
    distributionOther: string;
    platforms: string[];
    platformsOther: string;
    directOutreach: string[];
    directOutreachOther: string;
  };
  onUpdate: (data: any) => void;
};

export function GoalStepVisual({ language, orderData, onUpdate }: GoalStepVisualProps) {
  const toggleArrayValue = (arr: string[], value: string) => {
    return arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Info box with gradient */}
      <div className="relative overflow-hidden p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full blur-3xl opacity-30" />
        <div className="relative">
          <div className="flex items-start gap-3">
            <div className="text-3xl">💡</div>
            <div>
              <h4 className="text-blue-900 mb-2">
                {language === 'pl' ? 'Nie masz jeszcze dopietego briefu?' : 'Don\'t have a complete brief yet?'}
              </h4>
              <p className="text-sm text-blue-800">
                {language === 'pl'
                  ? 'To normalne. Na tym etapie wystarczy ogólna wizja. Pomagamy zamienić to w konkretny scenariusz. Szczegóły dopracujemy razem.'
                  : 'That\'s normal. At this stage, a general vision is enough. We help turn it into a concrete scenario. We\'ll refine the details together.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Project Goal */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center text-xl">
            🎯
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Co chcesz osiągnąć tym filmem?' : 'What do you want to achieve with this video?'}
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          {[
            { id: 'trials', label: language === 'pl' ? '📈 Zwiększyć triale' : '📈 Increase trials' },
            { id: 'demos', label: language === 'pl' ? '🎬 Zwiększyć demo requests' : '🎬 Increase demo requests' },
            { id: 'feature', label: language === 'pl' ? '✨ Wytłumaczyć feature' : '✨ Explain feature' },
            { id: 'trust', label: language === 'pl' ? '🤝 Zbudować trust' : '🤝 Build trust' }
          ].map((goal) => (
            <button
              key={goal.id}
              onClick={() => onUpdate({ projectGoal: goal.label })}
              className={`p-4 border-2 rounded-xl transition-all text-left ${
                orderData.projectGoal === goal.label
                  ? 'border-indigo-600 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-md'
                  : 'border-gray-200 hover:border-indigo-300 hover:shadow-sm'
              }`}
            >
              {goal.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={orderData.projectGoal}
          onChange={(e) => onUpdate({ projectGoal: e.target.value })}
          placeholder={language === 'pl' ? '💭 Lub wpisz własny cel...' : '💭 Or enter your own goal...'}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
        />
      </div>

      {/* Section 2: Target Audience */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center text-xl">
            👥
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Kto ma oglądać ten film?' : 'Who should watch this video?'}
          </label>
        </div>
        <textarea
          value={orderData.targetAudience}
          onChange={(e) => onUpdate({ targetAudience: e.target.value })}
          placeholder={language === 'pl' ? 'np. Founderzy SaaS, CTO, marketing managerowie...' : 'e.g. SaaS founders, CTOs, marketing managers...'}
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
        />
      </div>

      {/* Section 3: Product Info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-xl">
            📦
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Informacje o produkcie' : 'Product information'}
          </label>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              {language === 'pl' ? '🏷️ Nazwa produktu' : '🏷️ Product name'}
            </label>
            <input
              type="text"
              value={orderData.productName}
              onChange={(e) => onUpdate({ productName: e.target.value })}
              placeholder={language === 'pl' ? 'np. SuperApp' : 'e.g. SuperApp'}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              {language === 'pl' ? '📝 Opis produktu' : '📝 Product description'}
            </label>
            <textarea
              value={orderData.productDescription}
              onChange={(e) => onUpdate({ productDescription: e.target.value })}
              placeholder={language === 'pl' ? 'np. SuperApp to narzędzie do zarządzania projektami...' : 'e.g. SuperApp is a project management tool...'}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              {language === 'pl' ? '🌐 Strona internetowa firmy' : '🌐 Company website'}
            </label>
            <input
              type="text"
              value={orderData.companyWebsite}
              onChange={(e) => onUpdate({ companyWebsite: e.target.value })}
              placeholder={language === 'pl' ? 'np. https://superapp.com' : 'e.g. https://superapp.com'}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Section 4: Business Goals */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-xl">
            💰
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Cele biznesowe' : 'Business goals'}
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          {[
            { id: 'increaseRevenue', label: language === 'pl' ? '💵 Zwiększyć przychody' : '💵 Increase revenue' },
            { id: 'improveCustomerSatisfaction', label: language === 'pl' ? '😊 Poprawić zadowolenie' : '😊 Improve satisfaction' },
            { id: 'expandMarket', label: language === 'pl' ? '🌍 Rozwinąć rynek' : '🌍 Expand market' },
            { id: 'increaseBrandAwareness', label: language === 'pl' ? '📣 Zwiększyć świadomość' : '📣 Increase awareness' }
          ].map((goal) => (
            <button
              key={goal.id}
              onClick={() => onUpdate({ businessGoals: toggleArrayValue(orderData.businessGoals, goal.label) })}
              className={`p-4 border-2 rounded-xl transition-all text-left ${
                orderData.businessGoals.includes(goal.label)
                  ? 'border-green-600 bg-gradient-to-br from-green-50 to-emerald-50 shadow-md'
                  : 'border-gray-200 hover:border-green-300 hover:shadow-sm'
              }`}
            >
              {goal.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={orderData.businessGoalsOther}
          onChange={(e) => onUpdate({ businessGoalsOther: e.target.value })}
          placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
        />
      </div>

      {/* Section 5: Target Audience Type */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-xl">
            👔
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Typ odbiorców' : 'Target audience type'}
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          {[
            { id: 'developers', label: language === 'pl' ? '👨‍💻 Deweloperzy' : '👨‍💻 Developers' },
            { id: 'managers', label: language === 'pl' ? '👔 Menedżerowie' : '👔 Managers' },
            { id: 'investors', label: language === 'pl' ? '💼 Inwestorzy' : '💼 Investors' },
            { id: 'partners', label: language === 'pl' ? '🤝 Partnerzy' : '🤝 Partners' }
          ].map((goal) => (
            <button
              key={goal.id}
              onClick={() => onUpdate({ targetAudienceType: toggleArrayValue(orderData.targetAudienceType, goal.label) })}
              className={`p-4 border-2 rounded-xl transition-all text-left ${
                orderData.targetAudienceType.includes(goal.label)
                  ? 'border-orange-600 bg-gradient-to-br from-orange-50 to-amber-50 shadow-md'
                  : 'border-gray-200 hover:border-orange-300 hover:shadow-sm'
              }`}
            >
              {goal.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={orderData.targetAudienceOther}
          onChange={(e) => onUpdate({ targetAudienceOther: e.target.value })}
          placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
        />
      </div>

      {/* Section 6: Demographics */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-xl">
            👤
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Demografia' : 'Demographics'}
          </label>
        </div>
        
        {/* Gender */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-3">
            {language === 'pl' ? '🚻 Płeć' : '🚻 Gender'}
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            {[
              { id: 'male', label: language === 'pl' ? '👨 Mężczyźni' : '👨 Men' },
              { id: 'female', label: language === 'pl' ? '👩 Kobiety' : '👩 Women' },
              { id: 'nonBinary', label: language === 'pl' ? '🧑 Inne' : '🧑 Non-binary' }
            ].map((goal) => (
              <button
                key={goal.id}
                onClick={() => onUpdate({ gender: toggleArrayValue(orderData.gender, goal.label) })}
                className={`p-3 border-2 rounded-xl transition-all text-left ${
                  orderData.gender.includes(goal.label)
                    ? 'border-violet-600 bg-gradient-to-br from-violet-50 to-purple-50 shadow-md'
                    : 'border-gray-200 hover:border-violet-300 hover:shadow-sm'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={orderData.genderOther}
            onChange={(e) => onUpdate({ genderOther: e.target.value })}
            placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </div>

        {/* Age */}
        <div>
          <label className="block text-sm text-gray-600 mb-3">
            {language === 'pl' ? '🎂 Wiek' : '🎂 Age'}
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { id: '18-24', label: '18-24' },
              { id: '25-34', label: '25-34' },
              { id: '35-44', label: '35-44' },
              { id: '45-54', label: '45-54' },
              { id: '55+', label: '55+' }
            ].map((goal) => (
              <button
                key={goal.id}
                onClick={() => onUpdate({ age: toggleArrayValue(orderData.age, goal.label) })}
                className={`p-3 border-2 rounded-xl transition-all text-center ${
                  orderData.age.includes(goal.label)
                    ? 'border-violet-600 bg-gradient-to-br from-violet-50 to-purple-50 shadow-md'
                    : 'border-gray-200 hover:border-violet-300 hover:shadow-sm'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section 7: Message Type & Atmosphere */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-xl">
            💬
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Ton i atmosfera' : 'Tone & atmosphere'}
          </label>
        </div>

        {/* Message Type */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-3">
            {language === 'pl' ? '📢 Typ wiadomości' : '📢 Message type'}
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {[
              { id: 'informative', label: language === 'pl' ? 'ℹ️ Informacyjny' : 'ℹ️ Informative' },
              { id: 'persuasive', label: language === 'pl' ? '🎯 Perswazyjny' : '🎯 Persuasive' },
              { id: 'entertaining', label: language === 'pl' ? '🎉 Rozrywkowy' : '🎉 Entertaining' },
              { id: 'educational', label: language === 'pl' ? '📚 Edukacyjny' : '📚 Educational' }
            ].map((goal) => (
              <button
                key={goal.id}
                onClick={() => onUpdate({ messageType: goal.label })}
                className={`p-4 border-2 rounded-xl transition-all text-left ${
                  orderData.messageType === goal.label
                    ? 'border-rose-600 bg-gradient-to-br from-rose-50 to-pink-50 shadow-md'
                    : 'border-gray-200 hover:border-rose-300 hover:shadow-sm'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={orderData.messageTypeOther}
            onChange={(e) => onUpdate({ messageTypeOther: e.target.value })}
            placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </div>

        {/* Atmosphere */}
        <div>
          <label className="block text-sm text-gray-600 mb-3">
            {language === 'pl' ? '🎭 Atmosfera' : '🎭 Atmosphere'}
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {[
              { id: 'professional', label: language === 'pl' ? '💼 Profesjonalny' : '💼 Professional' },
              { id: 'casual', label: language === 'pl' ? '😎 Casualowy' : '😎 Casual' },
              { id: 'modern', label: language === 'pl' ? '✨ Nowoczesny' : '✨ Modern' },
              { id: 'classic', label: language === 'pl' ? '🎩 Klasyczny' : '🎩 Classic' }
            ].map((goal) => (
              <button
                key={goal.id}
                onClick={() => onUpdate({ atmosphere: toggleArrayValue(orderData.atmosphere, goal.label) })}
                className={`p-4 border-2 rounded-xl transition-all text-left ${
                  orderData.atmosphere.includes(goal.label)
                    ? 'border-rose-600 bg-gradient-to-br from-rose-50 to-pink-50 shadow-md'
                    : 'border-gray-200 hover:border-rose-300 hover:shadow-sm'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={orderData.atmosphereOther}
            onChange={(e) => onUpdate({ atmosphereOther: e.target.value })}
            placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </div>
      </div>

      {/* Section 8: Distribution & Platforms */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-xl">
            📡
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Dystrybucja i kanały' : 'Distribution & channels'}
          </label>
        </div>

        {/* Distribution */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-3">
            {language === 'pl' ? '📦 Główna dystrybucja' : '📦 Main distribution'}
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {[
              { id: 'email', label: language === 'pl' ? '📧 E-mail' : '📧 Email' },
              { id: 'socialMedia', label: language === 'pl' ? '📱 Social media' : '📱 Social media' },
              { id: 'website', label: language === 'pl' ? '🌐 Strona WWW' : '🌐 Website' },
              { id: 'events', label: language === 'pl' ? '🎪 Wydarzenia' : '🎪 Events' }
            ].map((goal) => (
              <button
                key={goal.id}
                onClick={() => onUpdate({ distribution: goal.label })}
                className={`p-4 border-2 rounded-xl transition-all text-left ${
                  orderData.distribution === goal.label
                    ? 'border-cyan-600 bg-gradient-to-br from-cyan-50 to-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-cyan-300 hover:shadow-sm'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={orderData.distributionOther}
            onChange={(e) => onUpdate({ distributionOther: e.target.value })}
            placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </div>

        {/* Platforms */}
        <div>
          <label className="block text-sm text-gray-600 mb-3">
            {language === 'pl' ? '📱 Platformy' : '📱 Platforms'}
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
            {[
              { id: 'linkedin', label: '💼 LinkedIn' },
              { id: 'twitter', label: '🐦 Twitter' },
              { id: 'facebook', label: '👥 Facebook' },
              { id: 'instagram', label: '📸 Instagram' },
              { id: 'youtube', label: '▶️ YouTube' }
            ].map((goal) => (
              <button
                key={goal.id}
                onClick={() => onUpdate({ platforms: toggleArrayValue(orderData.platforms, goal.label) })}
                className={`p-3 border-2 rounded-xl transition-all text-left ${
                  orderData.platforms.includes(goal.label)
                    ? 'border-cyan-600 bg-gradient-to-br from-cyan-50 to-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-cyan-300 hover:shadow-sm'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={orderData.platformsOther}
            onChange={(e) => onUpdate({ platformsOther: e.target.value })}
            placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </div>
      </div>

      {/* Section 9: Direct Outreach */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center text-xl">
            🚀
          </div>
          <label className="text-xl text-gray-900">
            {language === 'pl' ? 'Bezpośrednie dotarcie' : 'Direct outreach'}
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          {[
            { id: 'emailCampaigns', label: language === 'pl' ? '📧 Kampanie e-mail' : '📧 Email campaigns' },
            { id: 'webinars', label: language === 'pl' ? '🎓 Webinary' : '🎓 Webinars' },
            { id: 'liveEvents', label: language === 'pl' ? '🎪 Wydarzenia live' : '🎪 Live events' },
            { id: 'coldCalls', label: language === 'pl' ? '☎️ Cold calling' : '☎️ Cold calls' }
          ].map((goal) => (
            <button
              key={goal.id}
              onClick={() => onUpdate({ directOutreach: toggleArrayValue(orderData.directOutreach, goal.label) })}
              className={`p-4 border-2 rounded-xl transition-all text-left ${
                orderData.directOutreach.includes(goal.label)
                  ? 'border-teal-600 bg-gradient-to-br from-teal-50 to-cyan-50 shadow-md'
                  : 'border-gray-200 hover:border-teal-300 hover:shadow-sm'
              }`}
            >
              {goal.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={orderData.directOutreachOther}
          onChange={(e) => onUpdate({ directOutreachOther: e.target.value })}
          placeholder={language === 'pl' ? '💭 Lub wpisz własny...' : '💭 Or enter your own...'}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
        />
      </div>
    </div>
  );
}
