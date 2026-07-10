import type { LucideIcon } from "lucide-react";
import {
  Camera,
  CheckCircle2,
  Dumbbell,
  GlassWater,
  Salad,
  ScrollText,
} from "lucide-react";

export type Rule = {
  number: number;
  title: string;
  slug: string;
  href: string;
  icon: LucideIcon;
  tone: "purple" | "blue" | "green" | "pink" | "cyan" | "orange";
  description: string;
  checklist: string[];
  examples: string[];
  warning?: string;
};

export const rules: Rule[] = [
  {
    number: 1,
    title: "Follow a Diet",
    slug: "diet",
    href: "/rules/diet",
    icon: Salad,
    tone: "orange",
    description: "You choose the diet. You follow it 100%.",
    checklist: [
      "Follow a diet or nutrition plan of your choice.",
      "No cheat meals.",
      "No alcohol.",
      "Be consistent and disciplined with your nutrition every day.",
    ],
    examples: [
      "Keto",
      "Carnivore",
      "Calorie Deficit",
      "Intermittent Fasting",
      "Whole Foods",
      "Any healthy nutrition plan",
    ],
    warning: "There are no cheat meals during the 75 days.",
  },
  {
    number: 2,
    title: "Two Workouts",
    slug: "workouts",
    href: "/rules/workouts",
    icon: Dumbbell,
    tone: "purple",
    description: "Complete two separate 45-minute workouts every day.",
    checklist: [
      "Complete workout #1 for at least 45 minutes.",
      "Complete workout #2 for at least 45 minutes.",
      "One workout must be outdoors.",
      "Keep the workouts separate.",
    ],
    examples: ["Weight training", "Running", "Walking", "Cycling", "Yoga"],
    warning: "If one workout is missed, the day does not count.",
  },
  {
    number: 3,
    title: "Drink Water",
    slug: "water",
    href: "/rules/water",
    icon: GlassWater,
    tone: "cyan",
    description: "Drink your full daily water target before the day ends.",
    checklist: [
      "Drink 3.8 L of water.",
      "Track your intake throughout the day.",
      "Finish before going to sleep.",
    ],
    examples: ["Morning bottle", "Workout bottle", "Meal reminders", "Evening finish"],
  },
  {
    number: 4,
    title: "Read 10 Pages",
    slug: "reading",
    href: "/rules/reading",
    icon: ScrollText,
    tone: "blue",
    description: "Read 10 pages from a nonfiction or self-development book.",
    checklist: [
      "Read at least 10 pages.",
      "Use a physical book or accepted reading format.",
      "Choose material that helps you improve.",
    ],
    examples: ["Self-development", "Business", "Leadership", "Health", "Mindset"],
  },
  {
    number: 5,
    title: "Progress Photo",
    slug: "photo",
    href: "/rules/photo",
    icon: Camera,
    tone: "pink",
    description: "Take one progress photo every day.",
    checklist: [
      "Take a daily progress photo.",
      "Use similar lighting when possible.",
      "Save the photo for progress tracking.",
    ],
    examples: ["Front photo", "Side photo", "Mirror photo", "Same outfit", "Same location"],
  },
  {
    number: 6,
    title: "Complete Daily",
    slug: "complete-daily",
    href: "/rules/complete-daily",
    icon: CheckCircle2,
    tone: "orange",
    description: "Complete every required task before the day is over.",
    checklist: [
      "Review every rule before finishing the day.",
      "Mark tasks only after they are done.",
      "Keep the streak honest.",
    ],
    examples: ["Daily checklist", "Evening review", "Habit tracking", "Final confirmation"],
    warning: "The challenge only works if every day is completed honestly.",
  },
];

export function getRuleBySlug(slug: string) {
  return rules.find((rule) => rule.slug === slug);
}
