/**
 * VoiceRecorderCard
 * Main capture UI for voice notes - mobile-first design
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, Square, Pause, Play, Send, X, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';

interface VoiceRecorderCardProps {
  projectId: string;
  projectName?: string;
  stepId?: string;
  stepName?: string;
  runId?: string;
  onRecordingComplete: (data: {
    blob: Blob;
    durationSeconds: number;
    projectId: string;
    stepId?: string;
    runId?: string;
  }) => void;
  onCancel?: () => void;
  maxDurationSeconds?: number;
  minDurationSeconds?: number;
  className?: string;
}

type RecordingState = 'idle' | 'recording' | 'paused' | 'processing';

export function VoiceRecorderCard({
  projectId,
  projectName,
  stepId,
  stepName,
  runId,
  onRecordingComplete,
  onCancel,
  maxDurationSeconds = 90,
  minDurationSeconds = 3,
  className,
}: VoiceRecorderCardProps) {
  const [state, setState] = useState<RecordingState>('idle');
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waveformData, setWaveformData] = useState<number[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // Auto-stop at max duration
  useEffect(() => {
    if (state === 'recording' && duration >= maxDurationSeconds) {
      handleStop();
    }
  }, [duration, maxDurationSeconds, state]);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup audio analyser for waveform
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Setup media recorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4',
      });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(1000); // Collect data every second
      setState('recording');
      setDuration(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setDuration(d => d + 1);
      }, 1000);

      // Start waveform visualization
      const updateWaveform = () => {
        if (analyserRef.current && state === 'recording') {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          
          // Sample every 4th value for display
          const samples = Array.from(dataArray)
            .filter((_, i) => i % 4 === 0)
            .map(v => v / 255);
          
          setWaveformData(prev => [...prev.slice(-30), Math.max(...samples)]);
        }
        animationRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();

    } catch (err) {
      setError('Nie można uzyskać dostępu do mikrofonu');
      console.error('Recording error:', err);
    }
  }, [state]);

  const handleStop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setState('processing');
    
    // Short delay to ensure blob is ready
    setTimeout(() => setState('idle'), 500);
  }, []);

  const handlePause = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      setState('paused');
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, []);

  const handleResume = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      setState('recording');
      timerRef.current = setInterval(() => {
        setDuration(d => d + 1);
      }, 1000);
    }
  }, []);

  const handleSend = useCallback(() => {
    if (audioBlob && duration >= minDurationSeconds) {
      onRecordingComplete({
        blob: audioBlob,
        durationSeconds: duration,
        projectId,
        stepId,
        runId,
      });
      // Reset state
      setAudioBlob(null);
      setDuration(0);
      setWaveformData([]);
    }
  }, [audioBlob, duration, minDurationSeconds, projectId, stepId, runId, onRecordingComplete]);

  const handleCancel = useCallback(() => {
    handleStop();
    setAudioBlob(null);
    setDuration(0);
    setWaveformData([]);
    onCancel?.();
  }, [handleStop, onCancel]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (duration / maxDurationSeconds) * 100;
  const isRecording = state === 'recording';
  const isPaused = state === 'paused';
  const hasRecording = audioBlob && duration >= minDurationSeconds;

  return (
    <div className={cn(
      'bg-white rounded-2xl shadow-lg border border-gray-100 p-6',
      'max-w-md mx-auto',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-500">Nagranie dla</p>
          <p className="font-medium text-gray-900">{projectName || 'Projekt'}</p>
          {stepName && (
            <p className="text-sm text-blue-600">{stepName}</p>
          )}
        </div>
        {onCancel && (
          <button
            onClick={handleCancel}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Waveform / Timer */}
      <div className="flex items-center justify-center h-24 mb-6">
        {isRecording || isPaused ? (
          <div className="flex items-center gap-1 h-16">
            {waveformData.map((value, index) => (
              <div
                key={index}
                className={cn(
                  'w-1 bg-blue-500 rounded-full transition-all duration-100',
                  isPaused && 'bg-gray-300'
                )}
                style={{ height: `${Math.max(4, value * 64)}px` }}
              />
            ))}
            {waveformData.length < 30 && 
              Array(30 - waveformData.length).fill(0).map((_, i) => (
                <div key={`empty-${i}`} className="w-1 h-1 bg-gray-200 rounded-full" />
              ))
            }
          </div>
        ) : audioBlob ? (
          <div className="text-center">
            <div className="text-4xl font-light text-gray-900 mb-2">
              {formatTime(duration)}
            </div>
            <p className="text-sm text-gray-500">Gotowe do wysłania</p>
          </div>
        ) : (
          <div className="text-center text-gray-400">
            <Mic className="h-12 w-12 mx-auto mb-2" />
            <p className="text-sm">Dotknij, aby nagrać</p>
          </div>
        )}
      </div>

      {/* Timer display when recording */}
      {(isRecording || isPaused) && (
        <div className="text-center mb-4">
          <span className={cn(
            'text-3xl font-light',
            duration > maxDurationSeconds - 10 ? 'text-red-500' : 'text-gray-900'
          )}>
            {formatTime(duration)}
          </span>
          <span className="text-gray-400 text-sm ml-2">/ {formatTime(maxDurationSeconds)}</span>
        </div>
      )}

      {/* Progress bar */}
      {(isRecording || isPaused) && (
        <div className="h-1 bg-gray-100 rounded-full mb-6 overflow-hidden">
          <div
            className={cn(
              'h-full transition-all duration-1000',
              progress > 90 ? 'bg-red-500' : 'bg-blue-500'
            )}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-center text-red-500 text-sm mb-4">
          {error}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        {state === 'idle' && !audioBlob && (
          <Button
            onClick={startRecording}
            size="lg"
            className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg"
          >
            <Mic className="h-8 w-8" />
          </Button>
        )}

        {isRecording && (
          <>
            <Button
              onClick={handlePause}
              variant="outline"
              size="lg"
              className="h-12 w-12 rounded-full"
            >
              <Pause className="h-5 w-5" />
            </Button>
            <Button
              onClick={handleStop}
              size="lg"
              className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600"
            >
              <Square className="h-6 w-6" />
            </Button>
          </>
        )}

        {isPaused && (
          <>
            <Button
              onClick={handleResume}
              variant="outline"
              size="lg"
              className="h-12 w-12 rounded-full"
            >
              <Play className="h-5 w-5" />
            </Button>
            <Button
              onClick={handleStop}
              size="lg"
              className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600"
            >
              <Square className="h-6 w-6" />
            </Button>
          </>
        )}

        {state === 'processing' && (
          <div className="h-16 w-16 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        )}

        {state === 'idle' && audioBlob && (
          <>
            <Button
              onClick={() => {
                setAudioBlob(null);
                setDuration(0);
                setWaveformData([]);
              }}
              variant="outline"
              size="lg"
              className="h-12 w-12 rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
            <Button
              onClick={startRecording}
              variant="outline"
              size="lg"
              className="h-12 w-12 rounded-full"
            >
              <Mic className="h-5 w-5" />
            </Button>
            <Button
              onClick={handleSend}
              size="lg"
              disabled={!hasRecording}
              className="h-16 w-16 rounded-full bg-green-500 hover:bg-green-600"
            >
              <Send className="h-6 w-6" />
            </Button>
          </>
        )}
      </div>

      {/* Privacy note */}
      <p className="text-xs text-gray-400 text-center mt-6">
        Nagrania są szyfrowane i przetwarzane zgodnie z polityką prywatności.
      </p>
    </div>
  );
}

export default VoiceRecorderCard;
