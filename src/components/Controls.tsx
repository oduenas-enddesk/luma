import type { ProcessingParams } from "../lib/imageProcessing";
import Slider from "./Slider";

interface Props {
  params: ProcessingParams;
  onChange: (p: ProcessingParams) => void;
  onReset: () => void;
  onDownload: () => void;
  hasImage: boolean;
}

const MODES: { value: ProcessingParams["mode"]; label: string }[] = [
  { value: "none", label: "Off" },
  { value: "global", label: "Global" },
  { value: "adaptive", label: "Adaptive" },
];

export default function Controls({
  params,
  onChange,
  onReset,
  onDownload,
  hasImage,
}: Props) {
  const set = <K extends keyof ProcessingParams>(
    key: K,
    value: ProcessingParams[K],
  ) => onChange({ ...params, [key]: value });

  return (
    <aside className={`flex w-full shrink-0 flex-col gap-6 ${hasImage ? "lg:w-80" : ""}`}>
      {/* Brightness & Contrast */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xs font-semibold tracking-wider text-stone-500 uppercase">
          Brightness & Contrast
        </h2>
        <div className="space-y-4">
          <Slider
            label="Brightness"
            value={params.brightness}
            min={-150}
            max={150}
            step={1}
            onChange={(v) => set("brightness", v)}
            format={(v) => (v > 0 ? `+${v}` : `${v}`)}
            disabled={!hasImage}
          />
          <Slider
            label="Contrast"
            value={params.contrast}
            min={0}
            max={3}
            step={0.01}
            onChange={(v) => set("contrast", v)}
            format={(v) => `${v.toFixed(2)}x`}
            disabled={!hasImage}
          />
        </div>
      </section>

      {/* Thresholding */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xs font-semibold tracking-wider text-stone-500 uppercase">
          Thresholding
        </h2>

        <div className="mb-4 flex gap-2">
          {MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => set("mode", m.value)}
              disabled={!hasImage}
              className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                params.mode === m.value
                  ? "bg-[#C2573F] text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {params.mode === "global" && (
          <Slider
            label="Threshold"
            value={params.globalThreshold}
            min={0}
            max={255}
            step={1}
            onChange={(v) => set("globalThreshold", v)}
            disabled={!hasImage}
          />
        )}

        {params.mode === "adaptive" && (
          <div className="space-y-4">
            <Slider
              label="Block Size"
              value={params.adaptiveBlockSize}
              min={3}
              max={51}
              step={2}
              onChange={(v) => set("adaptiveBlockSize", v)}
              disabled={!hasImage}
            />
            <Slider
              label="Constant (C)"
              value={params.adaptiveC}
              min={-20}
              max={40}
              step={1}
              onChange={(v) => set("adaptiveC", v)}
              disabled={!hasImage}
            />
          </div>
        )}

        {params.mode !== "none" && (
          <label className="mt-4 flex items-center gap-2 text-sm text-stone-600">
            <input
              type="checkbox"
              checked={params.invertThreshold}
              onChange={(e) => set("invertThreshold", e.target.checked)}
              disabled={!hasImage}
              className="size-4 rounded border-stone-300 bg-white accent-[#C2573F]"
            />
            Invert
          </label>
        )}
      </section>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onReset}
          disabled={!hasImage}
          className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </button>
        <button
          onClick={onDownload}
          disabled={!hasImage}
          className="flex-1 rounded-xl bg-[#C2573F] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#A94528] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Download
        </button>
      </div>
    </aside>
  );
}
