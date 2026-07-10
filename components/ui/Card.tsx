import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-border/80 bg-card/95 p-5 shadow-2xl shadow-black/20 sm:p-6 ${className}`}
      {...props}
    />
  );
}
