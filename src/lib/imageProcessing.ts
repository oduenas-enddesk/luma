/**
 * Pure-canvas image processing utilities.
 *
 * Mirrors the OpenCV operations from the reference Python code:
 *   - Brightness: cv2.add / cv2.subtract (uniform pixel shift)
 *   - Contrast:   cv2.multiply with np.clip (scalar multiplication, clamped 0-255)
 *   - Global threshold: cv2.threshold (single value, binary)
 *   - Adaptive threshold: cv2.adaptiveThreshold (ADAPTIVE_THRESH_MEAN_C)
 */

export interface ProcessingParams {
  brightness: number;  // -255 … +255 (added to every channel)
  contrast: number;    // 0.0 … 3.0  (multiplied against every channel)
  mode: "none" | "global" | "adaptive";
  globalThreshold: number;      // 0–255
  adaptiveBlockSize: number;    // odd ≥ 3
  adaptiveC: number;            // constant subtracted from local mean
  invertThreshold: boolean;
}

export const DEFAULT_PARAMS: ProcessingParams = {
  brightness: 0,
  contrast: 1.0,
  mode: "none",
  globalThreshold: 128,
  adaptiveBlockSize: 13,
  adaptiveC: 7,
  invertThreshold: false,
};

function clamp(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function toGrayscale(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Build a full-size grayscale buffer from RGBA ImageData.
 * Applies brightness + contrast first (same pipeline order as the reference code).
 */
function buildGrayBuffer(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  brightness: number,
  contrast: number,
): Float64Array {
  const gray = new Float64Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const off = i * 4;
    let r = src[off] * contrast + brightness;
    let g = src[off + 1] * contrast + brightness;
    let b = src[off + 2] * contrast + brightness;
    r = clamp(r);
    g = clamp(g);
    b = clamp(b);
    gray[i] = toGrayscale(r, g, b);
  }
  return gray;
}

/**
 * Integral image for O(1) block-sum queries used by adaptive thresholding.
 */
function buildIntegralImage(gray: Float64Array, w: number, h: number): Float64Array {
  const integral = new Float64Array(w * h);
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    for (let x = 0; x < w; x++) {
      rowSum += gray[y * w + x];
      integral[y * w + x] = rowSum + (y > 0 ? integral[(y - 1) * w + x] : 0);
    }
  }
  return integral;
}

function integralSum(
  integral: Float64Array,
  w: number,
  x1: number, y1: number,
  x2: number, y2: number,
): number {
  let sum = integral[y2 * w + x2];
  if (x1 > 0) sum -= integral[y2 * w + (x1 - 1)];
  if (y1 > 0) sum -= integral[(y1 - 1) * w + x2];
  if (x1 > 0 && y1 > 0) sum += integral[(y1 - 1) * w + (x1 - 1)];
  return sum;
}

/**
 * Process the source image data and write the result into `dst`.
 */
export function processImage(
  src: ImageData,
  dst: ImageData,
  params: ProcessingParams,
): void {
  const { width, height } = src;
  const { brightness, contrast, mode, globalThreshold, adaptiveBlockSize, adaptiveC, invertThreshold } = params;

  if (mode === "none") {
    // Brightness + contrast only (no thresholding) — matches cv2.add / cv2.multiply + np.clip
    for (let i = 0; i < width * height; i++) {
      const off = i * 4;
      dst.data[off]     = clamp(src.data[off]     * contrast + brightness);
      dst.data[off + 1] = clamp(src.data[off + 1] * contrast + brightness);
      dst.data[off + 2] = clamp(src.data[off + 2] * contrast + brightness);
      dst.data[off + 3] = src.data[off + 3];
    }
    return;
  }

  const gray = buildGrayBuffer(src.data, width, height, brightness, contrast);

  if (mode === "global") {
    // cv2.threshold — single value binary threshold
    for (let i = 0; i < width * height; i++) {
      const off = i * 4;
      const pass = invertThreshold
        ? gray[i] < globalThreshold
        : gray[i] >= globalThreshold;
      const v = pass ? 255 : 0;
      dst.data[off] = dst.data[off + 1] = dst.data[off + 2] = v;
      dst.data[off + 3] = src.data[off + 3];
    }
    return;
  }

  // Adaptive thresholding — cv2.adaptiveThreshold(ADAPTIVE_THRESH_MEAN_C)
  const halfBlock = Math.floor(adaptiveBlockSize / 2);
  const integral = buildIntegralImage(gray, width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const x1 = Math.max(0, x - halfBlock);
      const y1 = Math.max(0, y - halfBlock);
      const x2 = Math.min(width - 1, x + halfBlock);
      const y2 = Math.min(height - 1, y + halfBlock);

      const area = (x2 - x1 + 1) * (y2 - y1 + 1);
      const localMean = integralSum(integral, width, x1, y1, x2, y2) / area;
      const threshold = localMean - adaptiveC;

      const idx = y * width + x;
      const off = idx * 4;
      const pass = invertThreshold
        ? gray[idx] < threshold
        : gray[idx] >= threshold;
      const v = pass ? 255 : 0;
      dst.data[off] = dst.data[off + 1] = dst.data[off + 2] = v;
      dst.data[off + 3] = src.data[off + 3];
    }
  }
}
