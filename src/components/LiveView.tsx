import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  RefreshCw,
  SwitchCamera,
  AlertTriangle,
  Award,
  CheckCircle2,
  Upload,
  Loader2,
} from 'lucide-react';
import { LoadedYogaModel } from '../lib/teachableMachine';
import { CameraFacing, ModelLoadState, PredictionItem } from '../types/yoga';
import { PredictionPanel } from './PredictionPanel';
import { HoldTimerRing } from './HoldTimerRing';
import { formatPoseLabel, getPoseGuide } from '../lib/poseGuides';
import { playSuccessChime } from '../lib/sound';

interface LiveViewProps {
  model: LoadedYogaModel | null;
  modelState: ModelLoadState;
  onRetryModel: () => void;
  autoStartSignal: number;
  thresholdPercent: number;
  onThresholdChange: (value: number) => void;
  targetHoldSec: number;
  onTargetHoldChange: (value: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRecordHold: (poseName: string, durationSec: number, peakConfidence: number) => void;
  onSwitchToUpload: () => void;
}

export const LiveView: React.FC<LiveViewProps> = ({
  model,
  modelState,
  onRetryModel,
  autoStartSignal,
  thresholdPercent,
  onThresholdChange,
  targetHoldSec,
  onTargetHoldChange,
  soundEnabled,
  onToggleSound,
  onRecordHold,
  onSwitchToUpload,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const isPredictingFrameRef = useRef(false);
  const lastAutoStartHandledRef = useRef<number>(0);

  // Hold tracking refs to maintain real-clock precision inside requestAnimationFrame
  const holdPoseRef = useRef<string | null>(null);
  const holdStartMsRef = useRef<number | null>(null);
  const lastGoodMsRef = useRef<number>(0);
  const peakConfidenceRef = useRef<number>(0);
  const completedCycleRef = useRef<boolean>(false);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<CameraFacing>('user');
  const [predictions, setPredictions] = useState<PredictionItem[]>([]);
  const [activeHoldPose, setActiveHoldPose] = useState<string | null>(null);
  const [holdElapsedSec, setHoldElapsedSec] = useState<number>(0);
  const [justCompletedPose, setJustCompletedPose] = useState<string | null>(null);

  const celebrationTimeoutRef = useRef<number | null>(null);

  const resetHoldState = useCallback((recordPartial = false) => {
    if (
      recordPartial &&
      holdPoseRef.current &&
      holdStartMsRef.current !== null &&
      !completedCycleRef.current
    ) {
      const elapsedSec = (lastGoodMsRef.current - holdStartMsRef.current) / 1000;
      if (elapsedSec >= 3) {
        onRecordHold(
          holdPoseRef.current,
          Math.round(elapsedSec),
          Math.round(peakConfidenceRef.current)
        );
      }
    }
    holdPoseRef.current = null;
    holdStartMsRef.current = null;
    lastGoodMsRef.current = 0;
    peakConfidenceRef.current = 0;
    completedCycleRef.current = false;
    setActiveHoldPose(null);
    setHoldElapsedSec(0);
  }, [onRecordHold]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isPredictingFrameRef.current = false;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    if (overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
    }

    resetHoldState(true);
    setIsCameraActive(false);
    setIsStartingCamera(false);
    setPredictions([]);
  }, [resetHoldState]);

  const startCamera = useCallback(
    async (requestedFacing: CameraFacing) => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera access is unavailable in this browser context. Try HTTPS or upload a photo instead.'
        );
        return;
      }

      stopCamera();
      setCameraError(null);
      setIsStartingCamera(true);

      try {
        const constraints: MediaStreamConstraints = {
          audio: false,
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 960 },
            height: { ideal: 720 },
          },
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        const videoEl = videoRef.current;
        if (!videoEl) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        videoEl.srcObject = stream;
        await videoEl.play();

        setIsCameraActive(true);
        setIsStartingCamera(false);
      } catch (err) {
        setIsStartingCamera(false);
        setIsCameraActive(false);

        const domErr = err as DOMException | Error;
        if (domErr.name === 'NotAllowedError' || domErr.name === 'PermissionDeniedError') {
          setCameraError(
            'Camera permission was denied. Please allow camera access in your browser site settings and tap Retry.'
          );
        } else if (domErr.name === 'NotFoundError' || domErr.name === 'DevicesNotFoundError') {
          setCameraError(
            'No camera was detected on this device. You can switch to Upload mode to test a photo.'
          );
        } else if (domErr.name === 'NotReadableError' || domErr.name === 'TrackStartError') {
          setCameraError(
            'Your camera appears to be in use by another app. Close other video apps and try again.'
          );
        } else {
          setCameraError(
            domErr.message || 'Unable to start the camera. Try refreshing or uploading a photo.'
          );
        }
      }
    },
    [stopCamera]
  );

  const handleToggleCamera = () => {
    if (isCameraActive) {
      stopCamera();
    } else {
      startCamera(facingMode);
    }
  };

  const handleSwitchCamera = () => {
    const nextFacing: CameraFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (isCameraActive) {
      startCamera(nextFacing);
    }
  };

  // Auto-start camera when triggered from Welcome screen
  useEffect(() => {
    if (autoStartSignal > 0 && autoStartSignal !== lastAutoStartHandledRef.current) {
      lastAutoStartHandledRef.current = autoStartSignal;
      startCamera(facingMode);
    }
  }, [autoStartSignal, facingMode, startCamera]);

  // Clean up camera stream and timers on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (celebrationTimeoutRef.current !== null) {
        window.clearTimeout(celebrationTimeoutRef.current);
      }
    };
  }, []);

  // Real-time prediction loop with requestAnimationFrame
  useEffect(() => {
    if (!isCameraActive || !model) {
      return;
    }

    let cancelled = false;
    const isMirrored = facingMode === 'user';

    const processHoldFrame = (sorted: PredictionItem[]) => {
      const now = performance.now();
      const top = sorted[0];
      const topPct = top ? top.probability * 100 : 0;

      if (top && topPct >= thresholdPercent) {
        if (holdPoseRef.current === top.className && holdStartMsRef.current !== null) {
          lastGoodMsRef.current = now;
          peakConfidenceRef.current = Math.max(peakConfidenceRef.current, topPct);

          const elapsed = (now - holdStartMsRef.current) / 1000;
          setHoldElapsedSec(elapsed);

          if (elapsed >= targetHoldSec && !completedCycleRef.current) {
            completedCycleRef.current = true;
            if (soundEnabled) {
              playSuccessChime();
            }
            onRecordHold(
              top.className,
              targetHoldSec,
              Math.round(peakConfidenceRef.current)
            );
            setJustCompletedPose(top.className);
            if (celebrationTimeoutRef.current !== null) {
              window.clearTimeout(celebrationTimeoutRef.current);
            }
            celebrationTimeoutRef.current = window.setTimeout(() => {
              setJustCompletedPose(null);
            }, 3400);
          }
        } else {
          // Switched to a new confident pose; archive previous partial >= 3s if unrecorded
          if (
            holdPoseRef.current &&
            holdStartMsRef.current !== null &&
            !completedCycleRef.current
          ) {
            const prevElapsed = (lastGoodMsRef.current - holdStartMsRef.current) / 1000;
            if (prevElapsed >= 3) {
              onRecordHold(
                holdPoseRef.current,
                Math.round(prevElapsed),
                Math.round(peakConfidenceRef.current)
              );
            }
          }

          holdPoseRef.current = top.className;
          holdStartMsRef.current = now;
          lastGoodMsRef.current = now;
          peakConfidenceRef.current = topPct;
          completedCycleRef.current = false;
          setActiveHoldPose(top.className);
          setHoldElapsedSec(0);
        }
      } else if (holdPoseRef.current && holdStartMsRef.current !== null) {
        // Brief 350ms grace window prevents single-frame flicker from breaking a steady hold
        if (now - lastGoodMsRef.current > 350) {
          resetHoldState(true);
        }
      }
    };

    const loop = async () => {
      if (cancelled) {
        return;
      }

      const videoEl = videoRef.current;
      if (
        videoEl &&
        videoEl.readyState >= 2 &&
        videoEl.videoWidth > 0 &&
        !isPredictingFrameRef.current
      ) {
        isPredictingFrameRef.current = true;
        try {
          const result = await model.predict(videoEl, {
            mirrored: isMirrored,
            overlayCanvas: model.modelType === 'pose' ? overlayCanvasRef.current : null,
          });
          if (!cancelled && result.length > 0) {
            setPredictions(result);
            processHoldFrame(result);
          }
        } catch {
          // Ignore single transient frame decode errors
        } finally {
          isPredictingFrameRef.current = false;
        }
      }

      if (!cancelled) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [
    isCameraActive,
    model,
    facingMode,
    thresholdPercent,
    targetHoldSec,
    soundEnabled,
    onRecordHold,
    resetHoldState,
  ]);

  const topPrediction = predictions[0];
  const topPercent = topPrediction ? Math.round(topPrediction.probability * 100) : 0;
  const isPoseCorrect = isCameraActive && predictions.length > 0 && topPercent >= thresholdPercent;
  const topGuide = topPrediction ? getPoseGuide(topPrediction.className) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Camera Stage & Controls */}
      <div className="lg:col-span-7 space-y-4">
        <div
          className={`relative rounded-[24px] overflow-hidden bg-slate-900 aspect-[4/3] sm:aspect-[16/11] transition-all duration-300 ${
            isPoseCorrect
              ? 'ring-4 ring-emerald-500/80 shadow-[0_0_42px_-6px_rgba(16,185,129,0.6)]'
              : 'ring-1 ring-slate-900/10 dark:ring-white/15 shadow-xl shadow-slate-900/10 dark:shadow-black/40'
          }`}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${
              facingMode === 'user' ? '-scale-x-100' : ''
            } ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Skeleton overlay canvas for Pose models */}
          {model?.modelType === 'pose' && (
            <canvas
              ref={overlayCanvasRef}
              className={`pointer-events-none absolute inset-0 w-full h-full object-cover ${
                facingMode === 'user' ? '-scale-x-100' : ''
              }`}
            />
          )}

          {/* Scrim + Live HUD Overlay when active */}
          {isCameraActive && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    {isPoseCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        Pose detected
                      </span>
                    ) : (
                      <span className="text-white/80">Adjust your pose…</span>
                    )}
                    <span aria-hidden="true" className="text-white/50">
                      ·
                    </span>
                    <span className="text-white/80">
                      {facingMode === 'user' ? 'Front camera' : 'Back camera'}
                    </span>
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-bold truncate mt-0.5">
                    {topPrediction ? formatPoseLabel(topPrediction.className) : 'Analyzing…'}
                  </p>
                </div>

                <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold shrink-0">
                  {topPrediction ? `${topPercent}%` : '—'}
                </span>
              </div>
            </>
          )}

          {/* Celebration Banner */}
          {justCompletedPose && (
            <div className="animate-soft-pop absolute top-4 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-2xl bg-emerald-600/95 backdrop-blur-md text-white shadow-lg flex items-center gap-2.5 whitespace-nowrap">
              <Award className="w-5 h-5 shrink-0" />
              <span className="font-display font-semibold text-sm sm:text-base">
                Great job! {formatPoseLabel(justCompletedPose)} held for {targetHoldSec}s
              </span>
            </div>
          )}

          {/* Inactive / Loading / Error Overlays */}
          {!isCameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-800 via-slate-900 to-teal-950 text-white">
              {isStartingCamera ? (
                <div className="space-y-3">
                  <Loader2 className="w-9 h-9 animate-spin text-teal-400 mx-auto" />
                  <p className="font-display text-lg font-semibold">Starting camera…</p>
                  <p className="text-sm text-slate-300 max-w-xs">
                    Please allow camera permission if prompted by your browser.
                  </p>
                </div>
              ) : cameraError ? (
                <div className="max-w-md space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-semibold">Camera unavailable</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{cameraError}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Retry Camera
                    </button>
                    <button
                      type="button"
                      onClick={onSwitchToUpload}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="max-w-sm space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center mx-auto">
                    <Camera className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-semibold">Ready for your session</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Position your mat so your full posture fits comfortably in frame.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    disabled={modelState.status === 'error'}
                    className="min-h-[48px] px-6 py-3 rounded-2xl bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" />
                    Start Camera
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Camera Controls Bar */}
        <div className="glass-surface rounded-[20px] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleCamera}
              disabled={isStartingCamera}
              className={`min-h-[44px] px-5 py-2.5 rounded-xl font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isCameraActive
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold'
              }`}
            >
              {isCameraActive ? (
                <>
                  <CameraOff className="w-4 h-4" />
                  Stop Camera
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  Start Camera
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSwitchCamera}
              disabled={isStartingCamera}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900/5 hover:bg-slate-900/10 dark:bg-white/10 dark:hover:bg-white/15 text-slate-800 dark:text-slate-100 font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SwitchCamera className="w-4 h-4" />
              {facingMode === 'user' ? 'Switch to Back' : 'Switch to Front'}
            </button>
          </div>

          {modelState.status === 'loading' && (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700 dark:text-teal-400" />
              <span>Loading model…</span>
            </div>
          )}

          {modelState.status === 'error' && (
            <button
              type="button"
              onClick={onRetryModel}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Model
            </button>
          )}
        </div>

        {/* Live Alignment Cue */}
        {isCameraActive && topGuide && (
          <div className="glass-surface rounded-[20px] p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-teal-700 dark:text-teal-400">
                Alignment cue · {topGuide.displayName}
              </span>
              <span>{topGuide.sanskritName}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {topGuide.alignmentTip}
            </p>
          </div>
        )}
      </div>

      {/* Right: Prediction Panel & Hold Timer */}
      <div className="lg:col-span-5 space-y-6">
        <PredictionPanel
          predictions={predictions}
          allLabels={modelState.labels}
          thresholdPercent={thresholdPercent}
          isPredicting={isCameraActive}
          emptyPrompt="Tap Start Camera to begin live yoga pose recognition."
        />

        <HoldTimerRing
          activePose={activeHoldPose}
          holdElapsedSec={holdElapsedSec}
          targetHoldSec={targetHoldSec}
          justCompletedPose={justCompletedPose}
          thresholdPercent={thresholdPercent}
          onThresholdChange={onThresholdChange}
          onTargetHoldChange={onTargetHoldChange}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onResetHold={() => resetHoldState(false)}
        />
      </div>
    </div>
  );
};
