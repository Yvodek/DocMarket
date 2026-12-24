import type { Metadata } from "next";
import Link from "next/link";
import { examPath, exams } from "@/lib/yvoexams/catalogue";
import { getGuide } from "@/lib/yvoexams/guides";
import { getBank, practicePath } from "@/lib/yvoexams/learning";
import { YVO_BRAND } from "@/lib/yvoexams/config";
import { HUB_PAGES } from "@/lib/yvoexams/seo";
import { absoluteUrl } from "@/lib/config/site";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";

// For students who failed an exam ("failed my exam", "how to pass the NCLEX after
// failing"). The retake table is taken from each exam guide's retakes section.

const PATH = "/exams/failed-exam-retake-plan";
const UPDATED = HUB_PAGES.find((p) => p.path === PATH)!.updated;
const TITLE = "Failed Your Exam? How to Plan Your Retake and Pass Next Time";
const DESCRIPTION = "Failed an exam? Here's how to review your score report, fix what went wrong and plan a retake, plus retake rules for the exams we cover.";

const FAQS = [
  { q: "What should I do right after failing an exam?", a: "Take a day or two to rest, then get your score report or diagnostic feedback. It shows which areas cost you the most and is the starting point for your retake plan." },
  { q: "How soon can I retake my exam?", a: "It depends on the exam. Many have a waiting period and a limit on attempts. See the retake rules below, and always confirm with the exam body." },
  { q: "Should I study the same way for my retake?", a: "Usually not. If your previous approach didn't work, change it: more practice questions, timed practice tests and targeted review of weak areas tend to help more than rereading." },
  { q: "Do schools or employers see failed attempts?", a: "It depends on the exam and the institution. Some report every attempt; others only your best or latest score. Check the exam body's score-reporting rules." },
  { q: "Can I get help preparing for a retake?", a: "Yes. A tutor can review your score report with you and build a plan, or you can join the Guaranteed Pass Programme for structured, expert-led preparation." },
];

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ${YVO_BRAND.name}` },
  description: DESCRIPTION,
  keywords: ["failed my exam", "how to pass after failing", "exam retake", "retake policy", "how to pass the nclex after failing", "failed exam what to do"],
  alternates: { canonical: PATH },
  openGraph: { type: "article", title: TITLE, description: DESCRIPTION, url: PATH },
};

export default function FailedExamPage() {
  const retakes = exams.flatMap((e) => {
    const g = getGuide(e);
    return g?.retakes?.length ? [{ exam: e, rule: g.retakes[0] }] : [];
  });
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Exams", path: "/exams" }, { name: "Failed your exam?", path: PATH }])} />
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: TITLE, description: DESCRIPTION, dateModified: UPDATED, author: { "@type": "Organization", name: YVO_BRAND.name }, publisher: { "@type": "Organization", name: YVO_BRAND.name }, mainEntityOfPage: absoluteUrl(PATH) }} />

      <section className="exam-hero compact">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/exams">Exams</Link></li><li aria-current="page">Failed your exam?</li></ol></nav>
          <h1>Failed your exam? <span>Plan your retake.</span></h1>
          <p className="lead">Many successful candidates failed at least once. A retake plan built on what went wrong gives you the best chance next time.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap hub-body">
          <article className="content-card">
            <h2>Step 1: Understand what happened</h2>
            <ul>
              <li><b>Read your score report.</b> Most exams show performance by topic or domain. Note the weakest areas with the biggest weights.</li>
              <li><b>Be honest about preparation.</b> Did you run out of time, misread questions, or not cover some topics?</li>
              <li><b>Check the logistics.</b> If tiredness, test-day problems or anxiety played a part, plan for them too.</li>
            </ul>
          </article>
          <article className="content-card">
            <h2>Step 2: Check the retake rules</h2>
            <p>Find your exam&apos;s waiting period, attempt limits and fees, then pick a date that gives you enough time to prepare properly. Retake rules for the exams we cover are listed below.</p>
          </article>
          <article className="content-card">
            <h2>Step 3: Change your approach</h2>
            <ul>
              <li>Start with a timed diagnostic test to see where you stand now.</li>
              <li>Spend most of your time on weak, high-weight topics.</li>
              <li>Do more practice questions, and review every mistake.</li>
              <li>Take at least two full-length practice tests under exam conditions.</li>
              <li>Get support: a tutor or study group can spot problems you miss.</li>
            </ul>
            <p>Use our <Link href="/exams/how-to-study-for-an-exam">study plans</Link> to structure your time.</p>
          </article>

          <article className="content-card">
            <h2>Retake rules by exam</h2>
            <p>From each exam guide. Rules change, so always confirm with the exam body before you book.</p>
            <div className="retake-list">
              {retakes.map(({ exam, rule }) => (
                <div className="retake-row" key={exam.slug}>
                  <b><Link href={examPath(exam)}>{exam.name}</Link></b>
                  <p>{rule}</p>
                  {getBank(exam.slug) ? <Link className="retake-practice" href={practicePath(exam.slug)}>Free {exam.name} practice →</Link> : null}
                </div>
              ))}
            </div>
          </article>

          <div>
            <div className="section-head" style={{ marginBottom: 16 }}><div><div className="eyebrow">FAQs</div><h2 style={{ fontSize: 26 }}>Retaking an exam</h2></div></div>
            <div className="faq-list">
              {FAQS.map((f) => <details className="gp-terms" key={f.q}><summary>{f.q}</summary><div className="terms-body"><p style={{ margin: 0 }}>{f.a}</p></div></details>)}
            </div>
          </div>
          <p className="reviewed">Updated {UPDATED}.</p>
        </div>
      </section>
    </>
  );
}
