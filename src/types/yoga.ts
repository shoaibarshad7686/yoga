export type ModelType = 'image' | 'pose';

export type AppTab = 'live' | 'upload' | 'stats' | 'poses';

export type CameraFacing = 'user' | 'environment';

export interface PredictionItem {
  className: string;
  probability: number;
}

export interface HoldRecord {
  id: string;
  poseName: string;
  durationSec: number;
  peakConfidence: number;
  completedAt: number;
}

export interface ModelLoadState {
  status: 'loading' | 'ready' | 'error';
  modelType: ModelType | null;
  labels: string[];
  modelName: string;
  errorMessage: string | null;
}
