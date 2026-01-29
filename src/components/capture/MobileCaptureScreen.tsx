/**
 * MobileCaptureScreen
 * Full-screen mobile capture experience
 */

import { useState, useCallback } from 'react';
import { 
  Mic, 
  Camera, 
  Video, 
  Play, 
  CheckCircle,
  ChevronDown,
  X,
  Cloud,
  CloudOff
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { VoiceRecorderCard } from './VoiceRecorderCard';
import { CaptureQueueDrawer } from './CaptureQueueDrawer';
import { useOfflineQueue } from '../../lib/offlineQueue';
import type { CaptureType } from '../../types/sop-brain';

interface Project {
  id: string;
  name: string;
  clientName?: string;
}

interface Step {
  id: string;
  name: string;
  runId: string;
}

interface MobileCaptureScreenProps {
  userId: string;
  userName: string;
  tenantId: string;
  recentProjects: Project[];
  activeSteps?: Step[];
  onClose?: () => void;
  className?: string;
}

type CaptureMode = 'select' | 'voice' | 'photo' | 'video' | 'checkin';

export function MobileCaptureScreen({
  userId,
  userName,
  tenantId,
  recentProjects,
  activeSteps = [],
  onClose,
  className,
}: MobileCaptureScreenProps) {
  const [mode, setMode] = useState<CaptureMode>('select');
  const [selectedProject, setSelectedProject] = useState<Project | null>(
    recentProjects[0] || null
  );
  const [selectedStep, setSelectedStep] = useState<Step | null>(null);
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const [showStepPicker, setShowStepPicker] = useState(false);

  const { add: addToQueue, isOnline, pendingCount } = useOfflineQueue();

  const handleVoiceComplete = useCallback(async (data: {
    blob: Blob;
    durationSeconds: number;
    projectId: string;
    stepId?: string;
    runId?: string;
  }) => {
    // Create object URL for local preview
    const localUri = URL.createObjectURL(data.blob);

    // Add to offline queue
    await addToQueue({
      type: 'voice_note' as CaptureType,
      projectId: data.projectId,
      stepId: data.stepId,
      runId: data.runId,
      mediaDuration: data.durationSeconds,
      localBlob: data.blob,
      localUri,
      capturedAt: new Date(),
      capturedBy: userId,
      capturedByName: userName,
    });

    // Reset to selection
    setMode('select');
  }, [addToQueue, userId, userName]);

  const handleCheckIn = useCallback(async (type: 'check_in' | 'check_out') => {
    if (!selectedProject) return;

    await addToQueue({
      type,
      projectId: selectedProject.id,
      stepId: selectedStep?.id,
      runId: selectedStep?.runId,
      capturedAt: new Date(),
      capturedBy: userId,
      capturedByName: userName,
    });
  }, [selectedProject, selectedStep, addToQueue, userId, userName]);

  const handlePhotoCapture = useCallback(async () => {
    // TODO: Implement photo capture with camera API
    // For now, use file input
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file || !selectedProject) return;

      const localUri = URL.createObjectURL(file);
      
      await addToQueue({
        type: 'photo' as CaptureType,
        projectId: selectedProject.id,
        stepId: selectedStep?.id,
        runId: selectedStep?.runId,
        localBlob: file,
        localUri,
        capturedAt: new Date(),
        capturedBy: userId,
        capturedByName: userName,
      });

      setMode('select');
    };

    input.click();
  }, [selectedProject, selectedStep, addToQueue, userId, userName]);

  return (
    <div className={cn(
      'fixed inset-0 bg-gray-50 z-50 flex flex-col',
      className
    )}>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isOnline ? (
            <Cloud className="h-5 w-5 text-green-500" />
          ) : (
            <CloudOff className="h-5 w-5 text-gray-400" />
          )}
          <span className="font-medium text-gray-900">Capture</span>
          {pendingCount > 0 && (
            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
              {pendingCount} oczekuje
            </span>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </header>

      {/* Project selector */}
      <div className="px-4 py-3 bg-white border-b border-gray-100">
        <button
          onClick={() => setShowProjectPicker(!showProjectPicker)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="text-left">
            <p className="text-xs text-gray-500">Projekt</p>
            <p className="font-medium text-gray-900">
              {selectedProject?.name || 'Wybierz projekt'}
            </p>
            {selectedProject?.clientName && (
              <p className="text-xs text-gray-500">{selectedProject.clientName}</p>
            )}
          </div>
          <ChevronDown className={cn(
            'h-5 w-5 text-gray-400 transition-transform',
            showProjectPicker && 'rotate-180'
          )} />
        </button>

        {showProjectPicker && (
          <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
            {recentProjects.map(project => (
              <button
                key={project.id}
                onClick={() => {
                  setSelectedProject(project);
                  setShowProjectPicker(false);
                }}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-lg transition-colors',
                  selectedProject?.id === project.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'hover:bg-gray-50'
                )}
              >
                <p className="font-medium">{project.name}</p>
                {project.clientName && (
                  <p className="text-xs text-gray-500">{project.clientName}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Optional step selector */}
      {activeSteps.length > 0 && (
        <div className="px-4 py-2 bg-white border-b border-gray-100">
          <button
            onClick={() => setShowStepPicker(!showStepPicker)}
            className="w-full flex items-center justify-between p-2 text-sm"
          >
            <span className="text-gray-500">
              {selectedStep ? selectedStep.name : 'Opcjonalnie: wybierz krok'}
            </span>
            <ChevronDown className={cn(
              'h-4 w-4 text-gray-400 transition-transform',
              showStepPicker && 'rotate-180'
            )} />
          </button>

          {showStepPicker && (
            <div className="mt-2 space-y-1">
              <button
                onClick={() => {
                  setSelectedStep(null);
                  setShowStepPicker(false);
                }}
                className={cn(
                  'w-full text-left px-3 py-2 text-sm rounded-lg',
                  !selectedStep ? 'bg-gray-100' : 'hover:bg-gray-50'
                )}
              >
                Bez konkretnego kroku
              </button>
              {activeSteps.map(step => (
                <button
                  key={step.id}
                  onClick={() => {
                    setSelectedStep(step);
                    setShowStepPicker(false);
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2 text-sm rounded-lg',
                    selectedStep?.id === step.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'hover:bg-gray-50'
                  )}
                >
                  {step.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {mode === 'select' && (
          <div className="w-full max-w-md space-y-4">
            {/* Voice - primary CTA */}
            <button
              onClick={() => setMode('voice')}
              disabled={!selectedProject}
              className={cn(
                'w-full p-6 rounded-2xl flex items-center gap-4 transition-all',
                'bg-gradient-to-r from-blue-500 to-blue-600 text-white',
                'hover:from-blue-600 hover:to-blue-700',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'shadow-lg hover:shadow-xl'
              )}
            >
              <div className="h-14 w-14 rounded-full bg-white/20 flex items-center justify-center">
                <Mic className="h-7 w-7" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-lg">Notatka głosowa</p>
                <p className="text-sm text-blue-100">30-90 sekund</p>
              </div>
            </button>

            {/* Secondary actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handlePhotoCapture}
                disabled={!selectedProject}
                className={cn(
                  'p-4 rounded-xl flex flex-col items-center gap-2 transition-all',
                  'bg-white border border-gray-200',
                  'hover:border-gray-300 hover:shadow-md',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <Camera className="h-6 w-6 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Zdjęcie</span>
              </button>

              <button
                onClick={() => setMode('video')}
                disabled={!selectedProject}
                className={cn(
                  'p-4 rounded-xl flex flex-col items-center gap-2 transition-all',
                  'bg-white border border-gray-200',
                  'hover:border-gray-300 hover:shadow-md',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <Video className="h-6 w-6 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Wideo</span>
              </button>
            </div>

            {/* Quick check-in/out */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">Szybkie akcje</p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleCheckIn('check_in')}
                  disabled={!selectedProject}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start kroku
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleCheckIn('check_out')}
                  disabled={!selectedProject}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Koniec kroku
                </Button>
              </div>
            </div>
          </div>
        )}

        {mode === 'voice' && selectedProject && (
          <VoiceRecorderCard
            projectId={selectedProject.id}
            projectName={selectedProject.name}
            stepId={selectedStep?.id}
            stepName={selectedStep?.name}
            runId={selectedStep?.runId}
            onRecordingComplete={handleVoiceComplete}
            onCancel={() => setMode('select')}
          />
        )}

        {mode === 'video' && (
          <div className="text-center text-gray-500">
            <Video className="h-12 w-12 mx-auto mb-4" />
            <p>Nagrywanie wideo - wkrótce dostępne</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setMode('select')}
            >
              Wróć
            </Button>
          </div>
        )}
      </div>

      {/* Queue drawer */}
      <CaptureQueueDrawer />
    </div>
  );
}

export default MobileCaptureScreen;
