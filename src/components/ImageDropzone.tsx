import { useCallback, useState, type DragEvent, type ChangeEvent } from "react";

interface Props {
  onFile: (file: File) => void;
}

export default function ImageDropzone({ onFile }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) onFile(file);
    },
    [onFile],
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-colors ${
        dragging
          ? "border-[#3B7D4F] bg-[#3B7D4F]/10"
          : "border-stone-300 bg-white hover:border-stone-400"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="mb-4 h-12 w-12 text-stone-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 16v-8m0 0-3 3m3-3 3 3M3 16.5V18a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 18v-1.5M7.5 12l-3 3m0 0h19.5m-19.5 0 3-3"
        />
      </svg>
      <p className="text-stone-600">
        Drop an image here or{" "}
        <span className="font-medium text-[#3B7D4F]">browse</span>
      </p>
      <p className="mt-1 text-sm text-stone-500">PNG, JPG, WebP, BMP</p>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </label>
  );
}
