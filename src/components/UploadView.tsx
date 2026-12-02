import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Trash2, Loader2 } from 'lucide-react';
import { LoadedYogaModel } from '../lib/teachableMachine';
import { ModelLoadState, PredictionItem } from '../types/yoga';
import { PredictionPanel } from './PredictionPanel';
import { getPoseGuide } from '../lib/poseGuides';

interface UploadViewProps {
  model: LoadedYogaModel | null;
  modelState: ModelLoadState;
  thresholdPercent: number;
}

export const UploadView: React.FC<UploadViewProps> = ({
  model,
  modelState,
  thresholdPercent,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [predictions, setPredictions] = useState<PredictionItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    setErrorMsg(null);
    setPredictions([]);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setFileName(file.name);
  };

  const runPredictionOnImage = async () => {
    const imgEl = imgRef.current;
    if (!imgEl || !model) {
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const results = await model.predict(imgEl, {
        mirrored: false,
        overlayCanvas: model.modelType === 'pose' ? overlayCanvasRef.current : null,
      });
      setPredictions(results);
    } catch {
      setErrorMsg('Could not analyze this image. Please try another photo.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setFileName('');
    setPredictions([]);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const topPrediction = predictions[0];
  const topPercent = topPrediction ? Math.round(topPrediction.probability * 100) : 0;
  const isPoseDetected = predictions.length > 0 && topPercent >= thresholdPercent;
  const topGuide = topPrediction ? getPoseGuide(topPrediction.className) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Upload Dropzone & Image Preview */}
      <div className="lg:col-span-7 space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
          aria-label="Upload yoga pose photo"
        />

        {!previewUrl ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`glass-surface rounded-[24px] p-8 sm:p-12 min-h-[340px] flex flex-col items-center justify-center text-center transition-all duration-150 ${
              isDragging
                ? 'ring-2 ring-teal-600 dark:ring-teal-400 bg-teal-50/60 dark:bg-teal-950/30'
                : ''
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-teal-700/10 dark:bg-teal-400/15 text-teal-700 dark:text-teal-300 flex items-center justify-center mb-4">
              <ImageIcon className="w-8 h-8" />
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
              Analyze a yoga photo
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md mt-2 leading-relaxed">
              Drag and drop a photo here, or choose an image from your device to check pose recognition and confidence scores.
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={modelState.status !== 'ready'}
              className="mt-6 min-h-[48px] px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 disabled:opacity-50 text-white dark:text-slate-950 font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              {modelState.status === 'loading' ? 'Loading Model…' : 'Choose Photo'}
            </button>

            {errorMsg && (
              <p className="mt-4 text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`relative rounded-[24px] overflow-hidden bg-slate-900 flex items-center justify-center min-h-[320px] max-h-[540px] transition-all duration-300 ${
                isPoseDetected
                  ? 'ring-4 ring-emerald-500/80 shadow-[0_0_40px_-6px_rgba(16,185,129,0.55)]'
                  : 'ring-1 ring-slate-900/10 dark:ring-white/15 shadow-xl shadow-slate-900/10'
              }`}
            >
              <img
                ref={imgRef}
                src={previewUrl}
                alt="Uploaded yoga pose preview"
                referrerPolicy="no-referrer"
                onLoad={runPredictionOnImage}
                className="w-full max-h-[540px] object-contain"
              />

              {model?.modelType === 'pose' && (
                <canvas
                  ref={overlayCanvasRef}
                  className="pointer-events-none absolute inset-0 w-full h-full object-contain"
                />
              )}

              {isAnalyzing && (
                <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-2">
                  <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
                  <span className="text-sm font-medium">Analyzing pose…</span>
                </div>
              )}
            </div>

            <div className="glass-surface rounded-[20px] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-slate-600 dark:text-slate-300 truncate max-w-xs">
                {fileName}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  New Photo
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900/5 hover:bg-slate-900/10 dark:bg-white/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </button>
              </div>
            </div>

            {topGuide && predictions.length > 0 && (
              <div className="glass-surface rounded-[20px] p-5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    {topGuide.displayName} · Alignment Tip
                  </span>
                  <span>{topGuide.sanskritName}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {topGuide.alignmentTip}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Prediction Breakdown */}
      <div className="lg:col-span-5">
        <PredictionPanel
          predictions={predictions}
          allLabels={modelState.labels}
          thresholdPercent={thresholdPercent}
          isPredicting={predictions.length > 0}
          emptyPrompt="Upload a yoga photo to see the model's pose probabilities."
        />
      </div>
    </div>
  );
};
