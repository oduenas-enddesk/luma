import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_PARAMS, processImage, type ProcessingParams } from "./imageProcessing";

export function useImageProcessor() {
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [params, setParams] = useState<ProcessingParams>(DEFAULT_PARAMS);
  const [fileName, setFileName] = useState<string>("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceDataRef = useRef<ImageData | null>(null);
  const rafRef = useRef<number>(0);

  const loadImage = useCallback((file: File) => {
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSourceImage(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  useEffect(() => {
    if (!sourceImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = sourceImage.naturalWidth;
    canvas.height = sourceImage.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(sourceImage, 0, 0);
    sourceDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }, [sourceImage]);

  useEffect(() => {
    if (!sourceDataRef.current || !canvasRef.current) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      const dst = ctx.createImageData(canvas.width, canvas.height);
      processImage(sourceDataRef.current!, dst, params);
      ctx.putImageData(dst, 0, 0);
    });
  }, [params, sourceImage]);

  const resetParams = useCallback(() => setParams(DEFAULT_PARAMS), []);

  const downloadImage = useCallback(() => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `luma-${fileName || "processed"}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  }, [fileName]);

  return {
    canvasRef,
    sourceImage,
    params,
    setParams,
    loadImage,
    resetParams,
    downloadImage,
    fileName,
  };
}
