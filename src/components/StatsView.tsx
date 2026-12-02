import React from 'react';
import { Clock, Trophy, Activity, RotateCcw, Camera } from 'lucide-react';
import { HoldRecord } from '../types/yoga';
import { formatPoseLabel } from '../lib/poseGuides';

interface StatsViewProps {
  history: HoldRecord[];
  onResetSession: () => void;
  onStartLivePractice: () => void;
}

function formatDuration(totalSec: number): string {
  if (totalSec < 60) {
    return `${totalSec}s`;
  }
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function formatTimestamp(ms: number): string {
  return new Date(ms).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const StatsView: React.FC<StatsViewProps> = ({
  history,
  onResetSession,
  onStartLivePractice,
}) => {
  const totalHoldSeconds = history.reduce((sum, item) => sum + item.durationSec, 0);
  const uniquePoses = new Set(history.map((item) => item.poseName));

  // Best pose: pose with highest accumulated hold time, breaking ties by peak confidence
  const poseSummary = new Map<string, { totalSec: number; peakConf: number }>();
  history.forEach((item) => {
    const existing = poseSummary.get(item.poseName) || { totalSec: 0, peakConf: 0 };
    poseSummary.set(item.poseName, {
      totalSec: existing.totalSec + item.durationSec,
      peakConf: Math.max(existing.peakConf, item.peakConfidence),
    });
  });

  let bestPoseName: string | null = null;
  let bestPoseStats: { totalSec: number; peakConf: number } | null = null;
  poseSummary.forEach((stats, poseName) => {
    if (
      !bestPoseStats ||
      stats.totalSec > bestPoseStats.totalSec ||
      (stats.totalSec === bestPoseStats.totalSec && stats.peakConf > bestPoseStats.peakConf)
    ) {
      bestPoseName = poseName;
      bestPoseStats = stats;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Session Summary
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Track your held postures, duration, and consistency during this practice.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onResetSession}
            className="min-h-[44px] px-4 py-2 rounded-xl glass-surface hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Session
          </button>
        )}
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="glass-surface rounded-[24px] p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-sm font-medium">Poses Practiced</span>
            <Activity className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-50">
            {uniquePoses.size}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {history.length} {history.length === 1 ? 'recorded hold' : 'recorded holds'}
          </p>
        </div>

        <div className="glass-surface rounded-[24px] p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-sm font-medium">Total Hold Time</span>
            <Clock className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-50">
            {formatDuration(totalHoldSeconds)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active time above threshold
          </p>
        </div>

        <div className="glass-surface rounded-[24px] p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-sm font-medium">Best Pose</span>
            <Trophy className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 truncate">
            {bestPoseName ? formatPoseLabel(bestPoseName) : '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {bestPoseStats
              ? `${formatDuration((bestPoseStats as { totalSec: number; peakConf: number }).totalSec)} · ${(bestPoseStats as { totalSec: number; peakConf: number }).peakConf}% peak`
              : 'Complete a hold to unlock'}
          </p>
        </div>
      </div>

      {/* Session History List */}
      <div className="glass-surface rounded-[24px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-900/8 dark:border-white/10">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Practice History
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {history.length} {history.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              No poses recorded yet in this session. Start the camera and hold a pose steady for at least 3 seconds to log your progress.
            </p>
            <button
              type="button"
              onClick={onStartLivePractice}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              Go to Live Practice
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-900/8 dark:divide-white/10">
            {history.map((record) => (
              <li
                key={record.id}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 truncate">
                    {formatPoseLabel(record.poseName)}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <span>{formatTimestamp(record.completedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Peak {record.peakConfidence}%
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono tabular-nums text-sm sm:text-base font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatDuration(record.durationSec)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
