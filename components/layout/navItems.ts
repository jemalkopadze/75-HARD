import {
  CalendarDays,
  Home,
  ListChecks,
  Settings,
  TrendingUp,
  Trophy,
} from "lucide-react";

export const navItems = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
  },
  {
    label: "Progress",
    href: "/progress",
    icon: TrendingUp,
  },
  {
    label: "Leaderboard",
    href: "/leaderboard",
    icon: Trophy,
  },
  {
    label: "Rules",
    href: "/rules",
    icon: ListChecks,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
] as const;
