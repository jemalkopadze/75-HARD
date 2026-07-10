import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { RuleDetail } from "@/components/rules/RuleDetail";
import { getRuleBySlug, rules } from "@/data/rules";

type RuleDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return rules.map((rule) => ({
    slug: rule.slug,
  }));
}

export default async function RuleDetailPage({ params }: RuleDetailPageProps) {
  const { slug } = await params;
  const rule = getRuleBySlug(slug);

  if (!rule) {
    notFound();
  }

  return (
    <AppShell title="Rules">
      <RuleDetail rule={rule} />
    </AppShell>
  );
}
