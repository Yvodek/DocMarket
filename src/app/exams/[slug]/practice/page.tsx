import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { examPath, getExam } from "@/lib/yvoexams/catalogue";
import { banks, getBank, practicePath } from "@/lib/yvoexams/learning";
import { YVO_BRAND, examKeywords } from "@/lib/yvoexams/config";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { PracticeEngine } from "@/components/yvoexams/practice-engine";

export function generateStaticParams() {
  return Object.keys(banks).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/exams/[slug]/practice">): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExam(slug);
  const bank = getBank(slug);
  if (!exam || !bank) return {};
  const title = `Free ${exam.name} Practice Questions with Rationales | ${YVO_BRAND.name}`;
  return {
    title: { absolute: title },
    description: `Prepare for the proctored ${exam.name} exam with original practice questions in tutor, timed, custom and diagnostic modes, with an explanation for every option.`,
    keywords: examKeywords(exam.name),
    alternates: { canonical: practicePath(slug) },
    // Practice items are drafts awaiting expert review; keep them out of search until then.
    robots: bank.questions.every((q) => q.review === "expert-reviewed") ? undefined : { index: false, follow: true },
  };
}

export default async function PracticePage({ params }: PageProps<"/exams/[slug]/practice">) {
  const { slug } = await params;
  const exam = getExam(slug);
  const bank = getBank(slug);
  if (!exam || !bank) notFound();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: "Exams", path: "/exams" },
        { name: exam.name, path: examPath(exam) },
        { name: "Practice", path: practicePath(slug) },
      ])} />
      <section className="exam-hero compact">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/exams">Exams</Link></li>
              <li><Link href={examPath(exam)}>{exam.name}</Link></li>
              <li aria-current="page">Practice</li>
            </ol>
          </nav>
          <h1>{exam.name} <span>practice</span></h1>
          <p className="lead">{bank.outlineNote}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <PracticeEngine bank={bank} examName={exam.name} />
        </div>
      </section>
    </>
  );
}
