import { type RefObject } from "react";

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  hasImage: boolean;
}

export default function Canvas({ canvasRef, hasImage }: Props) {
  if (!hasImage) return null;

  return (
    <div className="flex flex-1 items-center justify-center overflow-auto rounded-2xl border border-stone-200 bg-stone-100 p-4 shadow-sm">
      <canvas
        ref={canvasRef}
        className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-2xl"
        style={{ imageRendering: "auto" }}
      />
    </div>
  );
}
