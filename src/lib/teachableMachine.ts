import { ModelType, PredictionItem } from '../types/yoga';

export const MODEL_BASE_URL = 'https://teachablemachine.withgoogle.com/models/z64Me2fQs/';

const TFJS_CDN = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@1.7.4/dist/tf.min.js';
const TM_IMAGE_CDN =
  'https://cdn.jsdelivr.net/npm/@teachablemachine/image@0.8.5/dist/teachablemachine-image.min.js';
const TM_POSE_CDN =
  'https://cdn.jsdelivr.net/npm/@teachablemachine/pose@0.8.6/dist/teachablemachine-pose.min.js';

interface TmMetadata {
  tfjsVersion?: string;
  tmVersion?: string;
  packageVersion?: string;
  packageName?: string;
  modelName?: string;
  labels?: string[];
  wordLabels?: string[];
}

interface TmPredictionRaw {
  className: string;
  probability: number;
}

interface TmImageModel {
  getTotalClasses: () => number;
  getClassLabels?: () => string[];
  predict: (
    image: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
    flipped?: boolean
  ) => Promise<TmPredictionRaw[]>;
}

interface TmPoseKeypoint {
  score: number;
  part: string;
  position: { x: number; y: number };
}

interface TmPoseResult {
  score: number;
  keypoints: TmPoseKeypoint[];
}

interface TmPoseModel {
  getTotalClasses: () => number;
  getClassLabels?: () => string[];
  estimatePose: (
    image: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
    flipHorizontal?: boolean
  ) => Promise<{ pose: TmPoseResult | null; posenetOutput: Float32Array }>;
  predict: (posenetOutput: Float32Array) => Promise<TmPredictionRaw[]>;
}

interface TmWindow extends Window {
  tf?: unknown;
  tmImage?: {
    load: (modelURL: string, metadataURL: string) => Promise<TmImageModel>;
  };
  tmPose?: {
    load: (modelURL: string, metadataURL: string) => Promise<TmPoseModel>;
    drawKeypoints: (
      keypoints: TmPoseKeypoint[],
      minConfidence: number,
      ctx: CanvasRenderingContext2D,
      scale?: number
    ) => void;
    drawSkeleton: (
      keypoints: TmPoseKeypoint[],
      minConfidence: number,
      ctx: CanvasRenderingContext2D,
      scale?: number
    ) => void;
  };
}

export interface LoadedYogaModel {
  modelType: ModelType;
  labels: string[];
  modelName: string;
  predict: (
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options?: {
      mirrored?: boolean;
      overlayCanvas?: HTMLCanvasElement | null;
    }
  ) => Promise<PredictionItem[]>;
}

const scriptLoadPromises = new Map<string, Promise<void>>();

/**
 * Loads an external CDN script once and caches the loading promise.
 */
function loadScriptOnce(src: string): Promise<void> {
  const existingPromise = scriptLoadPromises.get(src);
  if (existingPromise) {
    return existingPromise;
  }

  const alreadyInDom = Array.from(document.querySelectorAll('script')).find(
    (s) => s.src === src
  );

  const promise = new Promise<void>((resolve, reject) => {
    if (alreadyInDom && (alreadyInDom as HTMLScriptElement).dataset.loaded === 'true') {
      resolve();
      return;
    }

    const script = alreadyInDom || document.createElement('script');
    const onLoad = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    const onError = () => {
      scriptLoadPromises.delete(src);
      reject(new Error(`Unable to load library from ${src}`));
    };

    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });

    if (!alreadyInDom) {
      script.src = src;
      script.async = true;
      document.head.appendChild(script);
    } else if (src === TFJS_CDN && (window as TmWindow).tf) {
      // Script tag from index.html already finished loading before listener attached
      script.dataset.loaded = 'true';
      resolve();
    }
  });

  scriptLoadPromises.set(src, promise);
  return promise;
}

/**
 * Ensures TensorFlow.js is available globally before loading Teachable Machine libraries.
 */
async function ensureTfjsLoaded(): Promise<void> {
  const tmWindow = window as TmWindow;
  if (tmWindow.tf) {
    return;
  }
  await loadScriptOnce(TFJS_CDN);
  if (!(window as TmWindow).tf) {
    throw new Error('TensorFlow.js failed to initialize.');
  }
}

/**
 * Fetches metadata.json, detects whether the Teachable Machine model is
 * a Pose (@teachablemachine/pose) or Image (@teachablemachine/image) model,
 * dynamically loads the matching CDN library, and initializes the model.
 */
export async function loadYogaModel(
  baseUrl: string = MODEL_BASE_URL
): Promise<LoadedYogaModel> {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const modelURL = `${normalizedBase}model.json`;
  const metadataURL = `${normalizedBase}metadata.json`;

  const metaResponse = await fetch(metadataURL, { cache: 'no-cache' });
  if (!metaResponse.ok) {
    throw new Error(
      `Could not fetch model metadata (HTTP ${metaResponse.status}).`
    );
  }

  const metadata = (await metaResponse.json()) as TmMetadata;
  const rawLabels = Array.isArray(metadata.labels)
    ? metadata.labels
    : Array.isArray(metadata.wordLabels)
    ? metadata.wordLabels
    : [];

  if (rawLabels.length === 0) {
    throw new Error('No pose class labels were found in metadata.json.');
  }

  const packageName = String(metadata.packageName || '').toLowerCase();
  const modelType: ModelType = packageName.includes('pose') ? 'pose' : 'image';

  await ensureTfjsLoaded();

  const tmWindow = window as TmWindow;

  if (modelType === 'pose') {
    if (!tmWindow.tmPose) {
      await loadScriptOnce(TM_POSE_CDN);
    }
    if (!tmWindow.tmPose) {
      throw new Error('Teachable Machine Pose library failed to initialize.');
    }

    const poseModel = await tmWindow.tmPose.load(modelURL, metadataURL);
    const resolvedLabels =
      poseModel.getClassLabels?.() && poseModel.getClassLabels().length > 0
        ? poseModel.getClassLabels()
        : rawLabels;

    return {
      modelType: 'pose',
      labels: resolvedLabels,
      modelName: metadata.modelName || 'Teachable Machine Pose Model',
      predict: async (input, options) => {
        if (
          input instanceof HTMLVideoElement &&
          (input.readyState < 2 || input.videoWidth === 0 || input.videoHeight === 0)
        ) {
          return [];
        }

        const mirrored = Boolean(options?.mirrored);
        const { pose, posenetOutput } = await poseModel.estimatePose(input, mirrored);
        const rawPredictions = await poseModel.predict(posenetOutput);

        const overlayCanvas = options?.overlayCanvas;
        if (overlayCanvas) {
          const ctx = overlayCanvas.getContext('2d');
          if (ctx) {
            const targetW =
              input instanceof HTMLVideoElement
                ? input.videoWidth
                : input instanceof HTMLImageElement
                ? input.naturalWidth || input.width
                : input.width;
            const targetH =
              input instanceof HTMLVideoElement
                ? input.videoHeight
                : input instanceof HTMLImageElement
                ? input.naturalHeight || input.height
                : input.height;

            if (targetW > 0 && targetH > 0) {
              if (overlayCanvas.width !== targetW || overlayCanvas.height !== targetH) {
                overlayCanvas.width = targetW;
                overlayCanvas.height = targetH;
              }
              ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

              if (pose && tmWindow.tmPose) {
                const minPartConfidence = 0.5;
                tmWindow.tmPose.drawKeypoints(pose.keypoints, minPartConfidence, ctx);
                tmWindow.tmPose.drawSkeleton(pose.keypoints, minPartConfidence, ctx);
              }
            }
          }
        }

        return rawPredictions
          .map((item) => ({
            className: item.className,
            probability: item.probability,
          }))
          .sort((a, b) => b.probability - a.probability);
      },
    };
  }

  // Image model (@teachablemachine/image)
  if (!tmWindow.tmImage) {
    await loadScriptOnce(TM_IMAGE_CDN);
  }
  if (!tmWindow.tmImage) {
    throw new Error('Teachable Machine Image library failed to initialize.');
  }

  const imageModel = await tmWindow.tmImage.load(modelURL, metadataURL);
  const resolvedLabels =
    imageModel.getClassLabels?.() && imageModel.getClassLabels().length > 0
      ? imageModel.getClassLabels()
      : rawLabels;

  return {
    modelType: 'image',
    labels: resolvedLabels,
    modelName: metadata.modelName || 'Teachable Machine Image Model',
    predict: async (input, options) => {
      if (
        input instanceof HTMLVideoElement &&
        (input.readyState < 2 || input.videoWidth === 0 || input.videoHeight === 0)
      ) {
        return [];
      }

      const mirrored = Boolean(options?.mirrored);
      const rawPredictions = await imageModel.predict(input, mirrored);

      return rawPredictions
        .map((item) => ({
          className: item.className,
          probability: item.probability,
        }))
        .sort((a, b) => b.probability - a.probability);
    },
  };
}
