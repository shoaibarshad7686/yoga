import React from 'react';
import { Camera, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { ModelLoadState } from '../types/yoga';
import { getPoseGuide } from '../lib/poseGuides';

interface PosesViewProps {
  modelState: ModelLoadState;
  onRetryModel: () => void;
  onPracticePose: () => void;
}

export const PosesView: React.FC<PosesViewProps> = ({
  modelState,
  onRetryModel,
  onPracticePose,
}) => {
  if (modelState.status === 'loading') {
    return (
      <div className="glass-surface rounded-[24px] p-12 flex flex-col items-center justify-center text-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-700 dark:text-teal-400" />
        <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Loading pose library from model…
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Reading pose classes directly from metadata.json
        </p>
      </div>
    );
  }

  if (modelState.status === 'error') {
    return (
      <div className="glass-surface rounded-[24px] p-8 sm:p-10 text-center space-y-4">
        <AlertCircle className="w-9 h-9 text-rose-600 dark:text-rose-400 mx-auto" />
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Unable to load pose classes
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {modelState.errorMessage || 'Please check your connection and try again.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onRetryModel}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const guides = modelState.labels.map((label) => getPoseGuide(label));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Pose Guide
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            All {guides.length} poses loaded dynamically from your Teachable Machine model.
          </p>
        </div>

        <button
          type="button"
          onClick={onPracticePose}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Camera className="w-4 h-4" />
          Practice Live
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {guides.map((guide, index) => (
          <article
            key={guide.rawLabel}
            className="glass-surface rounded-[24px] p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              {/* Quiet metadata line + Title */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    0{index + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.focusArea}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                    {guide.displayName}
                  </h3>
                  <span className="text-xs italic text-slate-500 dark:text-slate-400 shrink-0">
                    {guide.sanskritName}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {guide.description}
              </p>

              {/* Benefits */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Key Benefits
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {guide.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Alignment Tip */}
            <div className="pt-4 border-t border-slate-900/8 dark:border-white/10 space-y-1.5">
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                Alignment Tip
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {guide.alignmentTip}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                Breath: {guide.breathCue}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
