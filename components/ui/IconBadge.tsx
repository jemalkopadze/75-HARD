import { Flame } from "lucide-react";

type IconBadgeProps = {
  className?: string;
};

export function IconBadge({ className = "" }: IconBadgeProps) {
  return (
    <div
      className={`flex size-16 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-2xl shadow-black/20 ${className}`}
    >
      <Flame className="size-8" aria-hidden="true" />
    </div>
  );
}
