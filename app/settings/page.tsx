import { Settings } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { InstallAppCard } from "@/components/pwa/InstallAppCard";
import { DailyChallengeCard } from "@/components/settings/DailyChallengeCard";
import { ProfileCard } from "@/components/settings/ProfileCard";
import { SettingsActions } from "@/components/settings/SettingsActions";
import { Card } from "@/components/ui/Card";
import { getProfile } from "@/lib/profile";
import { getDailyChallengeSettingsData } from "@/lib/settings";

const preferenceItems = [
  "Daily reminders",
  "Notification settings",
  "Theme customization",
  "Measurement units",
];

function isNextRedirect(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}

export default async function SettingsPage() {
  let profile;
  let dailyChallenge;

  try {
    [profile, dailyChallenge] = await Promise.all([
      getProfile(),
      getDailyChallengeSettingsData(),
    ]);
  } catch (error) {
    if (isNextRedirect(error)) {
      throw error;
    }

    return (
      <AppShell title="Settings">
        <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
          <Card className="space-y-3 border-red-500/30 bg-red-500/10">
            <h1 className="text-2xl font-bold tracking-normal text-foreground">
              Settings unavailable
            </h1>
            <p className="text-sm leading-6 text-red-200">
              {error instanceof Error
                ? error.message
                : "Could not load settings data."}
            </p>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title="Settings">
      <section className="mx-auto flex w-full max-w-md flex-col gap-5 lg:mx-0 lg:max-w-xl">
        <ProfileCard profile={profile} />

        <DailyChallengeCard challenge={dailyChallenge} />

        <Card className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-cyan/15 text-accent-cyan">
              <Settings className="size-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-normal text-foreground">
                App Preferences
              </h2>
              <p className="text-sm text-muted">
                Personalization features are coming soon.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {preferenceItems.map((item) => (
              <div
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-white/[0.03] p-3"
                key={item}
              >
                <div className="flex items-center gap-3">
                  <span className="size-2 rounded-full bg-accent-cyan" />
                  <p className="text-sm font-semibold text-foreground">
                    {item}
                  </p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-muted">
                  Coming soon
                </span>
              </div>
            ))}
          </div>
        </Card>

        <InstallAppCard />

        <SettingsActions />
      </section>
    </AppShell>
  );
}
