export type ProgressStat = {
  label: string;
  value: string;
  percent: number;
  accent: "purple" | "blue" | "pink" | "cyan";
};

export type WeightProgress = {
  currentKg: number;
  changeKg: string;
  chart: number[];
};

export const mockProgress = {
  overallPercent: 36,
  stats: [
    {
      label: "Workouts",
      value: "54 / 150",
      percent: 36,
      accent: "purple",
    },
    {
      label: "Water",
      value: "92.4 / 114 L",
      percent: 81,
      accent: "blue",
    },
    {
      label: "Reading",
      value: "270 / 750 pages",
      percent: 36,
      accent: "pink",
    },
    {
      label: "Progress Photos",
      value: "27 / 75",
      percent: 36,
      accent: "cyan",
    },
  ] satisfies ProgressStat[],
  weight: {
    currentKg: 82.4,
    changeKg: "-3.6",
    chart: [86, 85.3, 84.8, 84, 83.6, 82.9, 82.4],
  } satisfies WeightProgress,
};
