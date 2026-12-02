import React, { useState } from 'react';
import { Camera, Upload, BookOpen, RefreshCw, AlertCircle, Loader2, Sun, Moon } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ModelLoadState } from '../types/yoga';
import { formatPoseLabel } from '../lib/poseGuides';

interface WelcomeScreenProps {
  modelState: ModelLoadState;
  onRetryModel: () => void;
  onStartCamera: () => void;
  onOpenUpload: () => void;
  onOpenPoses: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  modelState,
  onRetryModel,
  onStartCamera,
  onOpenUpload,
  onOpenPoses,
  isDark,
  onToggleTheme,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col justify-between wellness-canvas">
      {/* Minimal 3-zone top bar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <BrandMark className="w-8 h-8" />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            YogaPose AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={onStartCamera}
            className="hover:text-teal-700 dark:hover:text-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Live Practice
          </button>
          <button
            type="button"
            onClick={onOpenUpload}
            className="hover:text-teal-700 dark:hover:text-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Upload Photo
          </button>
          <button
            type="button"
            onClick={onOpenPoses}
            className="hover:text-teal-700 dark:hover:text-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pose Library
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center glass-surface text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Hero Split */}
      <main className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Content Column */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <p className="text-sm font-medium text-teal-700 dark:text-teal-400 tracking-wide">
                Real-time posture guidance
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12] [text-wrap:balance]">
                Perfect your yoga with AI
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Step onto your mat and receive instant pose detection, live confidence feedback, and calming hold timers directly in your browser.
              </p>
            </div>

            {/* Dynamic Model Status */}
            <div className="py-1">
              {modelState.status === 'loading' && (
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-700 dark:text-teal-400 shrink-0" />
                  <span>Loading your Teachable Machine model…</span>
                </div>
              )}

              {modelState.status === 'ready' && (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                    <span className="font-medium text-teal-800 dark:text-teal-300">
                      {modelState.labels.length} poses ready
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {modelState.modelType === 'pose' ? 'Pose skeleton model' : 'Vision image model'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Runs privately on device</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    Recognizes{' '}
                    {modelState.labels.map((label) => formatPoseLabel(label)).join(', ')}.
                  </p>
                </div>
              )}

              {modelState.status === 'error' && (
                <div className="rounded-[20px] p-4 bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 space-y-3">
                  <div className="flex items-start gap-2.5 text-sm text-rose-800 dark:text-rose-200">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Could not load the yoga pose model</p>
                      <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                        {modelState.errorMessage || 'Check your internet connection and try again.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onRetryModel}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retry Loading Model
                  </button>
                </div>
              )}
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartCamera}
                className="min-h-[52px] px-7 py-3.5 rounded-[20px] bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-display font-semibold text-base inline-flex items-center gap-2.5 shadow-lg shadow-teal-900/15 dark:shadow-teal-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-5 h-5" />
                Start Camera
              </button>

              <button
                type="button"
                onClick={onOpenUpload}
                className="min-h-[52px] px-5 py-3.5 rounded-[20px] glass-surface hover:bg-white dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-100 font-medium text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-4 h-4" />
                Upload Photo
              </button>

              <button
                type="button"
                onClick={onOpenPoses}
                className="min-h-[52px] px-4 py-3.5 rounded-[20px] text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" />
                Pose Guide
              </button>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[280px] sm:min-h-[360px] lg:min-h-[440px] rounded-[24px] overflow-hidden shadow-xl shadow-slate-900/10 dark:shadow-black/40 border border-white/60 dark:border-white/10">
              {!imageError ? (
                <img
                  src="/src/assets/images/yoga_studio_sanctuary_1796201581681.jpg"
                  alt="Sunlit minimalist yoga sanctuary with sage walls, oak floors, and rolled linen mat"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-teal-800/20 via-emerald-700/15 to-slate-200 dark:from-teal-900/50 dark:via-slate-900 dark:to-purple-950/40 flex flex-col items-center justify-center p-8 text-center">
                  <BrandMark className="w-16 h-16 mb-4 opacity-90" />
                  <p className="font-display text-lg font-semibold text-slate-800 dark:text-slate-100">
                    Mindful Movement Studio
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <p className="text-xs font-medium text-white/80">On-device recognition</p>
                  <p className="font-display text-base sm:text-lg font-semibold">
                    Live Pose Feedback &amp; Hold Timer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 text-center sm:text-left">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Powered by Teachable Machine
        </p>
      </footer>
    </div>
  );
};
