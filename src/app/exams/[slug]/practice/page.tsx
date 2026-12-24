import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { examPath, getExam } from "@/lib/yvoexams/catalogue";
import { banks, getBank, practicePath } from "@/lib/yvoexams/learning";
import { YVO_BRAND, clip, examKeywords } from "@/lib/yvoexams/config";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { PracticeEngine } from "@/components/yvoexams/practice-engine";
import { getGuide } from "@/lib/yvoexams/guides";
import { answerText, practiceTitle, sampleQuestions } from "@/lib/yvoexams/seo";

export function generateStaticParams() {
  return Object.keys(banks).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/exams/[slug]/practice">): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExam(slug);
  const bank = getBank(slug);
  if (!exam || !bank) return {};
  const title = `${practiceTitle(exam.name)} | ${YVO_BRAND.name}`;
  return {
    title: { absolute: title },
    description: clip(`Free ${exam.name} practice questions and answers, with an explanation for every option. Prepare for the proctored ${exam.name} exam in tutor, timed or diagnostic mode.`),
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
  const samples = sampleQuestions(bank.questions);
  const hasGuide = Boolean(getGuide(exam));
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: "Exams", path: "/exams" },
        { name: exam.name, path: examPath(exam) },
        { name: "Practice", path: practicePath(slug) },
      ])} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Quiz",
        name: practiceTitle(exam.name),
        about: { "@type": "Thing", name: exam.name },
        educationalLevel: "Exam preparation",
        isAccessibleForFree: true,
        hasPart: samples.map((q) => ({
          "@type": "Question",
          eduQuestionType: q.kind === "numeric" ? "Short answer" : q.kind === "multi" ? "Checkbox" : "Multiple choice",
          text: q.stem,
          ...(q.kind !== "numeric" ? { suggestedAnswer: q.choices.map((c) => ({ "@type": "Answer", text: c.text })) } : {}),
          acceptedAnswer: { "@type": "Answer", text: answerText(q), answerExplanation: { "@type": "Comment", text: q.explanation } },
        })),
      }} />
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
      <section className="section alt" aria-labelledby="samplesTitle">
        <div className="wrap">
          <div className="section-head"><div><div className="eyebrow">Worked examples</div><h2 id="samplesTitle">Sample {exam.name} questions with answers</h2></div><p>Three of our original practice questions, with the answer and explanation. Start a practice session above for the full set.</p></div>
          <div className="faq-list">
            {samples.map((q, i) => (
              <details className="gp-terms sample-q" key={q.id}>
                <summary>Question {i + 1}: {q.stem}</summary>
                <div className="terms-body">
                  {q.kind !== "numeric" ? <ul>{q.choices.map((c) => <li key={c.id}>{c.text}</li>)}</ul> : null}
                  <p><b>Answer:</b> {answerText(q)}</p>
                  <p style={{ margin: 0 }}><b>Why:</b> {q.explanation}</p>
                </div>
              </details>
            ))}
          </div>
          <h3 style={{ marginTop: 28 }}>Topics covered</h3>
          <ul>{bank.topics.map((t) => <li key={t.id}>{t.name}{t.weight && !/practice mix|separate test/i.test(t.weight) ? ` (${t.weight})` : ""}</li>)}</ul>
          {hasGuide ? <p><Link href={examPath(exam)}>Read the full {exam.name} exam guide</Link>: format, passing score, eligibility and a study plan.</p> : null}
        </div>
      </section>
    </>
  );
}
