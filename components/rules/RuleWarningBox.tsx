import { AlertTriangle } from "lucide-react";

type RuleWarningBoxProps = {
  warning: string;
};

export function RuleWarningBox({ warning }: RuleWarningBoxProps) {
  return (
    <div className="flex gap-3 rounded-2xl border border-accent-orange/30 bg-accent-orange/10 p-5 text-accent-orange">
      <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p className="text-sm font-semibold leading-6">{warning}</p>
    </div>
  );
}
