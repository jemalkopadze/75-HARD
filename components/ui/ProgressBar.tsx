type ProgressBarProps = {
  value: number;
  max?: number;
  className?: string;
};

export function ProgressBar({
  value,
  max = 100,
  className = "",
}: ProgressBarProps) {
  const progress = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div
      className={`h-3 overflow-hidden rounded-full bg-white/10 ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
