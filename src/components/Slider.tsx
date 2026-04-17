interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  disabled?: boolean;
}

export default function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  disabled,
}: Props) {
  return (
    <div className={`space-y-1 ${disabled ? "opacity-40" : ""}`}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-stone-700">{label}</span>
        <span className="tabular-nums text-stone-500">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-stone-200 accent-[#C2573F] disabled:cursor-not-allowed"
      />
    </div>
  );
}
