import React from 'react';
import { CheckCircle2, Compass } from 'lucide-react';
import { PredictionItem } from '../types/yoga';
import { formatPoseLabel } from '../lib/poseGuides';

interface PredictionPanelProps {
  predictions: PredictionItem[];
  allLabels: string[];
  thresholdPercent: number;
  isPredicting: boolean;
  emptyPrompt?: string;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({
  predictions,
  allLabels,
  thresholdPercent,
  isPredicting,
  emptyPrompt = 'Start the camera to see real-time pose predictions.',
}) => {
  const sortedPredictions: PredictionItem[] =
    predictions.length > 0
      ? [...predictions].sort((a, b) => b.probability - a.probability)
      : allLabels.map((label) => ({ className: label, probability: 0 }));

  const top = sortedPredictions[0];
  const topPercent = top ? Math.round(top.probability * 100) : 0;
  const hasActiveReading = predictions.length > 0 && isPredicting;
  const isPoseDetected = hasActiveReading && topPercent >= thresholdPercent;

  return (
    <div className="glass-surface rounded-[24px] p-5 sm:p-6 space-y-5">
      {/* Status & Top Detected Pose */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          {!hasActiveReading ? (
            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              <Compass className="w-4 h-4 shrink-0" />
              <span>Ready to detect</span>
            </div>
          ) : isPoseDetected ? (
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Pose detected</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-300">
              <Compass className="w-4 h-4 shrink-0" />
              <span>Adjust your pose…</span>
            </div>
          )}

          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Threshold {thresholdPercent}%
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
            {hasActiveReading && top ? formatPoseLabel(top.className) : 'Waiting for frame'}
          </h2>
          <span
            className={`font-mono tabular-nums text-2xl sm:text-3xl font-semibold shrink-0 ${
              isPoseDetected
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {hasActiveReading ? `${topPercent}%` : '0%'}
          </span>
        </div>

        {!hasActiveReading && (
          <p className="text-sm text-slate-500 dark:text-slate-400">{emptyPrompt}</p>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-900/8 dark:bg-white/10" />

      {/* Sorted Class Probabilities */}
      <div className="space-y-3" aria-live="polite">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>All model classes</span>
          <span>Confidence</span>
        </div>

        <div className="space-y-2.5">
          {sortedPredictions.map((item, idx) => {
            const pct = Math.round(item.probability * 100);
            const isTop = idx === 0 && hasActiveReading;
            const isTopConfirmed = isTop && isPoseDetected;

            return (
              <div
                key={item.className}
                className={`rounded-2xl px-3.5 py-2.5 transition-colors duration-150 ${
                  isTopConfirmed
                    ? 'bg-emerald-500/12 dark:bg-emerald-400/12 border border-emerald-500/30'
                    : isTop
                    ? 'bg-teal-600/8 dark:bg-teal-400/10 border border-teal-600/20'
                    : 'bg-slate-900/[0.03] dark:bg-white/[0.03] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <span
                    className={`text-sm font-medium truncate ${
                      isTopConfirmed
                        ? 'text-emerald-900 dark:text-emerald-200 font-semibold'
                        : isTop
                        ? 'text-slate-900 dark:text-slate-100 font-semibold'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {formatPoseLabel(item.className)}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-xs sm:text-sm font-semibold shrink-0 ${
                      isTopConfirmed
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : isTop
                        ? 'text-teal-700 dark:text-teal-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>

                {/* Hardware-accelerated progress bar */}
                <div className="h-2 w-full rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full w-full rounded-full transition-transform duration-150 ease-out origin-left ${
                      isTopConfirmed
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : isTop
                        ? 'bg-teal-600 dark:bg-teal-400'
                        : 'bg-slate-400/70 dark:bg-slate-500/70'
                    }`}
                    style={{
                      transform: `scaleX(${Math.max(0, Math.min(1, item.probability))})`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
