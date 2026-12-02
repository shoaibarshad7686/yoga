import React from 'react';
import { Volume2, VolumeX, Award, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { formatPoseLabel } from '../lib/poseGuides';

interface HoldTimerRingProps {
  activePose: string | null;
  holdElapsedSec: number;
  targetHoldSec: number;
  justCompletedPose: string | null;
  thresholdPercent: number;
  onThresholdChange: (value: number) => void;
  onTargetHoldChange: (value: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onResetHold: () => void;
}

export const HoldTimerRing: React.FC<HoldTimerRingProps> = ({
  activePose,
  holdElapsedSec,
  targetHoldSec,
  justCompletedPose,
  thresholdPercent,
  onThresholdChange,
  onTargetHoldChange,
  soundEnabled,
  onToggleSound,
  onResetHold,
}) => {
  const size = 128;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = Math.min(1, Math.max(0, holdElapsedSec / Math.max(1, targetHoldSec)));
  const dashOffset = circumference * (1 - progress);
  const remainingSec = Math.max(0, Math.ceil(targetHoldSec - holdElapsedSec));
  const isGoalReached = holdElapsedSec >= targetHoldSec || Boolean(justCompletedPose);

  return (
    <div className="glass-surface rounded-[24px] p-5 sm:p-6 space-y-5">
      {/* Hold Ring Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Pose Hold Timer
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hold steady above {thresholdPercent}% for {targetHoldSec}s
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {holdElapsedSec > 0 && (
            <button
              type="button"
              onClick={onResetHold}
              aria-label="Reset hold timer"
              title="Reset timer"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute success chime' : 'Enable success chime'}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Circular Ring + Status */}
      <div className="flex items-center gap-5">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              className="stroke-slate-900/10 dark:stroke-white/10"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`transition-[stroke-dashoffset,stroke] duration-150 ease-out ${
                isGoalReached
                  ? 'stroke-emerald-500 dark:stroke-emerald-400'
                  : 'stroke-teal-700 dark:stroke-teal-400'
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-50">
              {holdElapsedSec.toFixed(1)}s
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {isGoalReached ? 'Complete' : `${remainingSec}s left`}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          {justCompletedPose ? (
            <div className="animate-soft-pop space-y-1">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                <Award className="w-4 h-4 shrink-0" />
                <span>Great job!</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
                Completed {targetHoldSec}s hold in{' '}
                <span className="font-semibold">{formatPoseLabel(justCompletedPose)}</span>.
              </p>
            </div>
          ) : activePose ? (
            <div className="space-y-1">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                Holding pose
              </p>
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                {formatPoseLabel(activePose)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Keep breathing smoothly until the ring completes.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Hold steady to begin
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Timer starts automatically once a pose stays above {thresholdPercent}% confidence.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-900/8 dark:bg-white/10" />

      {/* Threshold & Target Duration Sliders */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Practice Settings</span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="threshold-slider"
              className="font-medium text-slate-700 dark:text-slate-200"
            >
              Confidence Threshold
            </label>
            <span className="font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-300">
              {thresholdPercent}%
            </span>
          </div>
          <input
            id="threshold-slider"
            type="range"
            min={50}
            max={95}
            step={1}
            value={thresholdPercent}
            onChange={(e) => onThresholdChange(Number(e.target.value))}
            className="w-full wellness-slider"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="hold-target-slider"
              className="font-medium text-slate-700 dark:text-slate-200"
            >
              Target Hold Time
            </label>
            <span className="font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-300">
              {targetHoldSec}s
            </span>
          </div>
          <input
            id="hold-target-slider"
            type="range"
            min={5}
            max={60}
            step={5}
            value={targetHoldSec}
            onChange={(e) => onTargetHoldChange(Number(e.target.value))}
            className="w-full wellness-slider"
          />
        </div>
      </div>
    </div>
  );
};
