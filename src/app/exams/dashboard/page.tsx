import type { Metadata } from "next";
import Link from "next/link";
import { getExam } from "@/lib/yvoexams/catalogue";
import { banks } from "@/lib/yvoexams/learning";
import { YVO_BRAND } from "@/lib/yvoexams/config";
import { ProgressDashboard } from "@/components/yvoexams/progress-dashboard";

export const metadata: Metadata = {
  title: { absolute: `My progress | ${YVO_BRAND.name}` },
  description: "Your practice results, topic performance and personal study plan.",
  robots: { index: false, follow: true },
};

export default function DashboardPage() {
  const exams = Object.values(banks).map((bank) => ({ slug: bank.examSlug, name: getExam(bank.examSlug)?.name ?? bank.examSlug, bank }));
  return (
    <>
      <section className="exam-hero compact">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/exams">Exams</Link></li><li aria-current="page">My progress</li></ol></nav>
          <h1>My <span>progress</span></h1>
          <p className="lead">Track your accuracy by topic, see where to focus next and follow a study plan built around your exam date.</p>
        </div>
      </section>
      <section className="section"><div className="wrap"><ProgressDashboard exams={exams} /></div></section>
    </>
  );
}
