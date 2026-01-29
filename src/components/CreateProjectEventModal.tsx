import { useState } from 'react';
import { User, Order, OrderTask } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { X, Plus, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ProjectEvent,
  ProjectEventType,
  ProjectEventResponsibility,
  PROJECT_EVENT_CONFIGS,
  RESPONSIBILITY_LABELS,
} from '../types/projectEvents';
import { createProjectEvent } from '../services/projectEventService';

type CreateProjectEventModalProps = {
  isOpen: boolean;
  order: Order;
  currentUser: User;
  language?: 'pl' | 'en';
  onClose: () => void;
  onCreated: (event: ProjectEvent) => void;
};

export function CreateProjectEventModal({
  isOpen,
  order,
  currentUser,
  language = 'pl',
  onClose,
  onCreated,
}: CreateProjectEventModalProps) {
  const [type, setType] = useState<ProjectEventType>('OTHER');
  const [responsibility, setResponsibility] = useState<ProjectEventResponsibility>('SHARED');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [impactOnTimelineDays, setImpactOnTimelineDays] = useState(0);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);

  const config = PROJECT_EVENT_CONFIGS[type];

  const handleTypeChange = (newType: ProjectEventType) => {
    setType(newType);
    const newConfig = PROJECT_EVENT_CONFIGS[newType];
    setResponsibility(newConfig.defaultResponsibility);
    setSeverity(newConfig.severity);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      alert(language === 'pl' ? 'Podaj tytuł eventu' : 'Please provide event title');
      return;
    }

    const event = createProjectEvent({
      projectId: order.id,
      type,
      responsibility,
      title: title.trim(),
      description: description.trim(),
      createdByUserId: currentUser.id,
      impactOnTimelineDays,
      relatedTaskIds: selectedTasks.length > 0 ? selectedTasks : undefined,
      metadata: {
        severity,
      },
    });

    onCreated(event);
    handleClose();
  };

  const handleClose = () => {
    setType('OTHER');
    setResponsibility('SHARED');
    setTitle('');
    setDescription('');
    setImpactOnTimelineDays(0);
    setSeverity('medium');
    setSelectedTasks([]);
    onClose();
  };

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Nowe zdarzenie projektu', en: 'New Project Event' },
      eventType: { pl: 'Typ zdarzenia', en: 'Event Type' },
      eventTitle: { pl: 'Tytuł', en: 'Title' },
      eventDescription: { pl: 'Opis szczegółowy', en: 'Detailed Description' },
      responsibility: { pl: 'Odpowiedzialność', en: 'Responsibility' },
      timelineImpact: { pl: 'Wpływ na timeline (dni)', en: 'Timeline Impact (days)' },
      severity: { pl: 'Ważność', en: 'Severity' },
      relatedTasks: { pl: 'Powiązane zadania', en: 'Related Tasks' },
      noTasks: { pl: 'Brak zadań w projekcie', en: 'No tasks in project' },
      create: { pl: 'Utwórz zdarzenie', en: 'Create Event' },
      cancel: { pl: 'Anuluj', en: 'Cancel' },
      positive: { pl: 'Dodatnie = opóźnienie', en: 'Positive = delay' },
      negative: { pl: 'Ujemne = przyspieszenie', en: 'Negative = acceleration' },
      zero: { pl: 'Zero = brak wpływu', en: 'Zero = no impact' },
      canGenerateFee: {
        pl: '💰 Ten typ może generować koszty dodatkowe',
        en: '💰 This type can generate additional fees',
      },
    };
    return translations[key]?.[language] || key;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        >
          <Card className="p-8 relative">
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>

            {/* Header */}
            <h2 className="text-2xl font-bold mb-6">{t('title')}</h2>

            {/* Event Type */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">{t('eventType')}</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {(Object.keys(PROJECT_EVENT_CONFIGS) as ProjectEventType[]).map((eventType) => {
                  const eventConfig = PROJECT_EVENT_CONFIGS[eventType];
                  return (
                    <button
                      key={eventType}
                      onClick={() => handleTypeChange(eventType)}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        type === eventType
                          ? `${eventConfig.color.border} ${eventConfig.color.bg}`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{eventConfig.icon}</span>
                        <p className="text-sm font-semibold">
                          {eventConfig.label[language]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Can Generate Fee Notice */}
              {config.canGenerateAdditionalFee && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">{t('canGenerateFee')}</p>
                </div>
              )}
            </div>

            {/* Title */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">{t('eventTitle')}</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  language === 'pl'
                    ? 'Np. "Klient zmienił lokację zdjęciową"'
                    : 'E.g. "Client changed shooting location"'
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">
                {t('eventDescription')}
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  language === 'pl'
                    ? 'Szczegółowy opis zdarzenia, kontekstu i konsekwencji...'
                    : 'Detailed description of the event, context and consequences...'
                }
                rows={4}
                className="w-full"
              />
            </div>

            {/* Responsibility */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">
                {t('responsibility')}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(
                  Object.keys(RESPONSIBILITY_LABELS) as ProjectEventResponsibility[]
                ).map((resp) => (
                  <button
                    key={resp}
                    onClick={() => setResponsibility(resp)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      responsibility === resp
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Badge className={`${RESPONSIBILITY_LABELS[resp].color} mb-1`}>
                      {RESPONSIBILITY_LABELS[resp][language]}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline Impact */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">
                {t('timelineImpact')}
              </label>
              <input
                type="number"
                value={impactOnTimelineDays}
                onChange={(e) => setImpactOnTimelineDays(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <div className="flex gap-4 mt-2 text-xs text-gray-600">
                <span>• {t('positive')}</span>
                <span>• {t('negative')}</span>
                <span>• {t('zero')}</span>
              </div>
              {impactOnTimelineDays !== 0 && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-900">
                    {impactOnTimelineDays > 0
                      ? language === 'pl'
                        ? `⚠️ Projekt zostanie opóźniony o ${impactOnTimelineDays} dni`
                        : `⚠️ Project will be delayed by ${impactOnTimelineDays} days`
                      : language === 'pl'
                      ? `✅ Projekt zostanie przyspieszony o ${Math.abs(
                          impactOnTimelineDays
                        )} dni`
                      : `✅ Project will be accelerated by ${Math.abs(
                          impactOnTimelineDays
                        )} days`}
                  </p>
                </div>
              )}
            </div>

            {/* Severity */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">{t('severity')}</label>
              <div className="grid grid-cols-4 gap-3">
                {(['low', 'medium', 'high', 'critical'] as const).map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverity(sev)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      severity === sev
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="text-sm font-semibold capitalize">{sev}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Related Tasks */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">
                {t('relatedTasks')} ({language === 'pl' ? 'opcjonalnie' : 'optional'})
              </label>
              {order.tasks && order.tasks.length > 0 ? (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {order.tasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTasks.includes(task.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTasks([...selectedTasks, task.id]);
                          } else {
                            setSelectedTasks(selectedTasks.filter((id) => id !== task.id));
                          }
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm font-semibold">{task.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">{t('noTasks')}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button onClick={handleClose} variant="outline" className="flex-1">
                {t('cancel')}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!title.trim()}
                className="flex-1 bg-indigo-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('create')}
              </Button>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
