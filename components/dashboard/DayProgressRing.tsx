type DayProgressRingProps = {
  day: number;
  totalDays: number;
  percentComplete: number;
};

export function DayProgressRing({
  day,
  totalDays,
  percentComplete,
}: DayProgressRingProps) {
  const radius = 78;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const progressOffset =
    circumference - (percentComplete / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative size-52">
        <svg
          className="size-full -rotate-90"
          viewBox="0 0 180 180"
          aria-hidden="true"
        >
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="var(--primary)"
            strokeLinecap="round"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={progressOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-semibold uppercase text-muted">Day</span>
          <span className="text-6xl font-bold tracking-normal text-foreground">
            {day}
          </span>
          <span className="text-sm font-semibold uppercase text-muted">
            of {totalDays}
          </span>
        </div>
      </div>
      <p className="text-sm font-bold uppercase tracking-normal text-primary">
        {percentComplete}% complete
      </p>
    </div>
  );
}
