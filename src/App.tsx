import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  BarChart3,
  BookOpen,
  Sun,
  Moon,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LiveView } from './components/LiveView';
import { UploadView } from './components/UploadView';
import { StatsView } from './components/StatsView';
import { PosesView } from './components/PosesView';
import {
  LoadedYogaModel,
  loadYogaModel,
  MODEL_BASE_URL,
} from './lib/teachableMachine';
import { AppTab, HoldRecord, ModelLoadState } from './types/yoga';

const NAV_TABS: Array<{ id: AppTab; label: string; icon: typeof Camera }> = [
  { id: 'live', label: 'Live', icon: Camera },
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
  { id: 'poses', label: 'Poses', icon: BookOpen },
];

export default function App() {
  const modelRef = useRef<LoadedYogaModel | null>(null);

  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('live');
  const [autoStartSignal, setAutoStartSignal] = useState(0);

  // Theme state synced to html.dark
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    const saved = window.localStorage.getItem('yogapose-theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    window.localStorage.setItem('yogapose-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Model loading state
  const [modelState, setModelState] = useState<ModelLoadState>({
    status: 'loading',
    modelType: null,
    labels: [],
    modelName: '',
    errorMessage: null,
  });

  const initializeModel = useCallback(async () => {
    setModelState((prev) => ({
      ...prev,
      status: 'loading',
      errorMessage: null,
    }));

    try {
      const loaded = await loadYogaModel(MODEL_BASE_URL);
      modelRef.current = loaded;
      setModelState({
        status: 'ready',
        modelType: loaded.modelType,
        labels: loaded.labels,
        modelName: loaded.modelName,
        errorMessage: null,
      });
    } catch (err) {
      modelRef.current = null;
      setModelState({
        status: 'error',
        modelType: null,
        labels: [],
        modelName: '',
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Unable to load the Teachable Machine model.',
      });
    }
  }, []);

  useEffect(() => {
    initializeModel();
  }, [initializeModel]);

  // Practice settings
  const [thresholdPercent, setThresholdPercent] = useState<number>(85);
  const [targetHoldSec, setTargetHoldSec] = useState<number>(20);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Session stats state
  const [sessionHistory, setSessionHistory] = useState<HoldRecord[]>([]);

  const handleRecordHold = useCallback(
    (poseName: string, durationSec: number, peakConfidence: number) => {
      if (durationSec <= 0) {
        return;
      }
      const record: HoldRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        poseName,
        durationSec,
        peakConfidence,
        completedAt: Date.now(),
      };
      setSessionHistory((prev) => [record, ...prev]);
    },
    []
  );

  const handleResetSession = useCallback(() => {
    setSessionHistory([]);
  }, []);

  const handleEnterLiveWithCamera = () => {
    setShowWelcome(false);
    setActiveTab('live');
    setAutoStartSignal((n) => n + 1);
  };

  if (showWelcome) {
    return (
      <WelcomeScreen
        modelState={modelState}
        onRetryModel={initializeModel}
        onStartCamera={handleEnterLiveWithCamera}
        onOpenUpload={() => {
          setShowWelcome(false);
          setActiveTab('upload');
        }}
        onOpenPoses={() => {
          setShowWelcome(false);
          setActiveTab('poses');
        }}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />
    );
  }

  return (
    <div className="min-h-dvh flex flex-col wellness-canvas pb-20 md:pb-0">
      {/* 3-Zone Top Bar */}
      <header className="md:sticky md:top-0 z-30 backdrop-blur-xl bg-white/75 dark:bg-slate-950/75 border-b border-slate-900/8 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark className="w-8 h-8" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              YogaPose AI
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-900/5 dark:bg-white/5"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Utility Action (Theme Toggle) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center bg-slate-900/5 hover:bg-slate-900/10 dark:bg-white/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Global Model Loading / Error Banner */}
        {modelState.status === 'loading' && (
          <div className="glass-surface rounded-[20px] px-4 py-3 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
            <Loader2 className="w-4 h-4 animate-spin text-teal-700 dark:text-teal-400 shrink-0" />
            <span>Loading Teachable Machine yoga model and class labels…</span>
          </div>
        )}

        {modelState.status === 'error' && (
          <div className="rounded-[20px] p-4 bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>
                {modelState.errorMessage || 'Failed to load Teachable Machine model.'}
              </span>
            </div>
            <button
              type="button"
              onClick={initializeModel}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Model
            </button>
          </div>
        )}

        {/* Active View */}
        {activeTab === 'live' && (
          <LiveView
            model={modelRef.current}
            modelState={modelState}
            onRetryModel={initializeModel}
            autoStartSignal={autoStartSignal}
            thresholdPercent={thresholdPercent}
            onThresholdChange={setThresholdPercent}
            targetHoldSec={targetHoldSec}
            onTargetHoldChange={setTargetHoldSec}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onRecordHold={handleRecordHold}
            onSwitchToUpload={() => setActiveTab('upload')}
          />
        )}

        {activeTab === 'upload' && (
          <UploadView
            model={modelRef.current}
            modelState={modelState}
            thresholdPercent={thresholdPercent}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            history={sessionHistory}
            onResetSession={handleResetSession}
            onStartLivePractice={() => setActiveTab('live')}
          />
        )}

        {activeTab === 'poses' && (
          <PosesView
            modelState={modelState}
            onRetryModel={initializeModel}
            onPracticePose={() => setActiveTab('live')}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 text-center sm:text-left">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Powered by Teachable Machine
        </p>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-t border-slate-900/10 dark:border-white/10"
      >
        <div className="grid grid-cols-4 items-center h-16">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
