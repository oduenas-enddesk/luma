import { Analytics } from "@vercel/analytics/react";
import Canvas from "./components/Canvas";
import Controls from "./components/Controls";
import ImageDropzone from "./components/ImageDropzone";
import { useImageProcessor } from "./lib/useImageProcessor";

export default function App() {
  const {
    canvasRef,
    sourceImage,
    params,
    setParams,
    loadImage,
    resetParams,
    downloadImage,
    fileName,
  } = useImageProcessor();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-stone-200 bg-white/80 px-6 py-4 backdrop-blur">
        <div className="flex size-8 items-center justify-center rounded-lg bg-[#C2573F]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="size-5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v4m0 12v4m10-10h-4M6 12H2m15.07-5.07-2.83 2.83M9.76 14.24l-2.83 2.83m11.14 0-2.83-2.83M9.76 9.76 6.93 6.93" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-tight">Luma</h1>
          <p className="text-xs text-stone-500">
            Image brightness, contrast & thresholding
          </p>
        </div>
        {fileName && (
          <span className="ml-auto rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-xs text-stone-600">
            {fileName}
          </span>
        )}
      </header>

      {/* Body */}
      {sourceImage ? (
        <main className="flex flex-1 flex-col gap-6 p-6 lg:flex-row">
          <Controls
            params={params}
            onChange={setParams}
            onReset={resetParams}
            onDownload={downloadImage}
            hasImage
          />
          <Canvas canvasRef={canvasRef} hasImage />
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
          <div className="w-full max-w-lg">
            <Controls
              params={params}
              onChange={setParams}
              onReset={resetParams}
              onDownload={downloadImage}
              hasImage={false}
            />
          </div>
          <div className="w-full max-w-lg">
            <ImageDropzone onFile={loadImage} />
          </div>
        </main>
      )}
      <Analytics />
    </div>
  );
}
