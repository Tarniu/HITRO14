import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Brain, Link as LinkIcon, CheckCircle, Clock, AlertCircle, Loader } from 'lucide-react';

interface SkillCheckCardProps {
  role: string;
  onUpdate: (data: {
    skillCheckType?: 'test' | 'task';
    skillCheckTaskUrl?: string;
    skillCheckStatus?: 'pending' | 'approved' | 'rejected';
  }) => void;
}

export function SkillCheckCard({ role, onUpdate }: SkillCheckCardProps) {
  const { language } = useI18n();
  const [checkType, setCheckType] = useState<'test' | 'task' | null>(null);
  const [taskUrl, setTaskUrl] = useState('');
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [testCompleted, setTestCompleted] = useState(false);

  const handleSelectType = (type: 'test' | 'task') => {
    setCheckType(type);
    onUpdate({
      skillCheckType: type,
      skillCheckStatus: 'pending',
    });
  };

  const handleSubmitTask = () => {
    if (taskUrl.trim()) {
      setStatus('pending');
      onUpdate({
        skillCheckType: 'task',
        skillCheckTaskUrl: taskUrl,
        skillCheckStatus: 'pending',
      });
    }
  };

  const handleStartTest = () => {
    // Simulate test completion
    setTimeout(() => {
      setTestCompleted(true);
      setStatus('pending');
      onUpdate({
        skillCheckType: 'test',
        skillCheckStatus: 'pending',
      });
    }, 2000);
  };

  const getRoleTestDescription = () => {
    const descriptions: Record<string, { pl: string; en: string }> = {
      director: {
        pl: '5 pytań o storytelling, kadry i pracę z aktorami',
        en: '5 questions about storytelling, framing, and working with actors'
      },
      dop: {
        pl: '8 pytań o oświetlenie, ekspozycję i sprzęt',
        en: '8 questions about lighting, exposure, and equipment'
      },
      editor: {
        pl: '6 pytań o montaż, rytm i oprogramowanie',
        en: '6 questions about editing, pacing, and software'
      },
      colorist: {
        pl: '7 pytań o color grading, LUTs i korekcję barw',
        en: '7 questions about color grading, LUTs, and color correction'
      },
      sound_engineer: {
        pl: '6 pytań o dźwięk, mikrofony i post-produkcję audio',
        en: '6 questions about sound, microphones, and audio post-production'
      },
      motion_designer: {
        pl: '6 pytań o animację, After Effects i design',
        en: '6 questions about animation, After Effects, and design'
      },
    };
    return language === 'pl' ? descriptions[role]?.pl : descriptions[role]?.en;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
          <Brain className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">
            {language === 'pl' ? 'Sprawdzenie umiejętności' : 'Skill Check'}
          </h3>
          <p className="text-xs text-gray-500">
            {language === 'pl' ? 'Wybierz test lub prześlij przykład pracy' : 'Choose test or submit work sample'}
          </p>
        </div>
      </div>

      {!checkType ? (
        <div className="space-y-3">
          {/* Option 1: Test */}
          <button
            onClick={() => handleSelectType('test')}
            className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-amber-400 hover:bg-amber-50 transition-all text-left group"
          >
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium text-gray-900 mb-1">
                  {language === 'pl' ? 'Mini test wiedzy (5-8 min)' : 'Mini knowledge test (5-8 min)'}
                </div>
                <p className="text-sm text-gray-600">
                  {getRoleTestDescription() || (language === 'pl' 
                    ? '5-8 pytań związanych z Twoją rolą'
                    : '5-8 questions related to your role')}
                </p>
              </div>
              <div className="text-amber-600 group-hover:translate-x-1 transition-transform">→</div>
            </div>
          </button>

          {/* Option 2: Task Sample */}
          <button
            onClick={() => handleSelectType('task')}
            className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-amber-400 hover:bg-amber-50 transition-all text-left group"
          >
            <div className="flex items-start gap-3">
              <LinkIcon className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium text-gray-900 mb-1">
                  {language === 'pl' ? 'Prześlij przykład pracy' : 'Submit work sample'}
                </div>
                <p className="text-sm text-gray-600">
                  {language === 'pl' 
                    ? 'Link do portfolio, case study lub próbki pracy'
                    : 'Link to portfolio, case study, or work sample'}
                </p>
              </div>
              <div className="text-amber-600 group-hover:translate-x-1 transition-transform">→</div>
            </div>
          </button>

          <p className="text-xs text-gray-500 text-center">
            {language === 'pl' 
              ? 'Możesz pominąć teraz i wrócić później w ustawieniach'
              : 'You can skip now and return later in settings'}
          </p>
        </div>
      ) : checkType === 'test' ? (
        <div>
          {!testCompleted ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-amber-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">
                {language === 'pl' ? 'Mini test wiedzy' : 'Mini Knowledge Test'}
              </h4>
              <p className="text-sm text-gray-600 mb-4">
                {getRoleTestDescription()}
              </p>
              <button
                onClick={handleStartTest}
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700 transition-colors"
              >
                <Brain className="w-5 h-5" />
                {language === 'pl' ? 'Rozpocznij test' : 'Start test'}
              </button>
              <p className="text-xs text-gray-500 mt-3">
                {language === 'pl' ? '⏱️ Przewidywany czas: 5-8 minut' : '⏱️ Estimated time: 5-8 minutes'}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <Loader className="w-5 h-5 text-blue-600 animate-spin mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  {language === 'pl' ? 'Test ukończony - czeka na weryfikację' : 'Test completed - awaiting review'}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  {language === 'pl' 
                    ? 'Odpowiedzi zostaną zweryfikowane w ciągu 24h.'
                    : 'Answers will be verified within 24h.'}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : checkType === 'task' ? (
        <div>
          {status === 'pending' && taskUrl ? (
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  {language === 'pl' ? 'Próbka przesłana - czeka na weryfikację' : 'Sample submitted - awaiting review'}
                </p>
                <p className="text-xs text-blue-700 mt-1 truncate">{taskUrl}</p>
                <p className="text-xs text-blue-700 mt-2">
                  {language === 'pl' 
                    ? 'Zweryfikujemy w ciągu 24-48h.'
                    : 'We\'ll review within 24-48h.'}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <LinkIcon className="w-4 h-4 inline mr-2" />
                {language === 'pl' ? 'Link do próbki pracy' : 'Work sample link'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="url"
                value={taskUrl}
                onChange={(e) => setTaskUrl(e.target.value)}
                placeholder={language === 'pl' 
                  ? 'https://vimeo.com/..., https://behance.net/...'
                  : 'https://vimeo.com/..., https://behance.net/...'}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent mb-3"
              />
              <button
                onClick={handleSubmitTask}
                disabled={!taskUrl.trim()}
                className="w-full px-6 py-3 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                {language === 'pl' ? 'Prześlij do weryfikacji' : 'Submit for review'}
              </button>
              <p className="text-xs text-gray-500 mt-2 text-center">
                {language === 'pl' 
                  ? 'Powinien to być link do pracy, którą wykonałeś osobiście'
                  : 'Should be a link to work you personally completed'}
              </p>
            </div>
          )}
        </div>
      ) : null}

      {/* Status Messages */}
      {status === 'approved' && (
        <div className="mt-4 flex items-start gap-2 p-3 bg-green-50 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-green-900">
              {language === 'pl' ? 'Umiejętności potwierdzone!' : 'Skills verified!'}
            </p>
            <p className="text-xs text-green-700 mt-0.5">
              {language === 'pl' 
                ? 'Awansowałeś na Level 2: Skill Verified'
                : 'You advanced to Level 2: Skill Verified'}
            </p>
          </div>
        </div>
      )}

      {status === 'rejected' && (
        <div className="mt-4 flex items-start gap-2 p-3 bg-red-50 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-900">
              {language === 'pl' ? 'Wymaga uzupełnienia' : 'Needs more information'}
            </p>
            <p className="text-xs text-red-700 mt-0.5">
              {language === 'pl' 
                ? 'Spróbuj przesłać bardziej szczegółową próbkę pracy.'
                : 'Try submitting a more detailed work sample.'}
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        💡 {language === 'pl'
          ? 'Weryfikacja daje Ci dostęp do lepszych projektów. Zrobisz to w 3–6 minut.'
          : 'Verification gives you access to better projects. Takes 3–6 minutes.'}
      </div>
    </div>
  );
}
