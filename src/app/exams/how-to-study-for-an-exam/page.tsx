import type { Metadata } from "next";
import Link from "next/link";
import { YVO_BRAND } from "@/lib/yvoexams/config";
import { HUB_PAGES } from "@/lib/yvoexams/seo";
import { absoluteUrl } from "@/lib/config/site";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";

// Study plans for the time students actually have. The time frames come from the
// searches students make ("how to study for an exam in one day / 3 days / a week /
// 2 weeks"), recorded in yvoexams/SEO_KEYWORD_MAP.md.

const PATH = "/exams/how-to-study-for-an-exam";
const UPDATED = HUB_PAGES.find((p) => p.path === PATH)!.updated;
const TITLE = "How to Study for an Exam: Plans for 1 Day, 1 Week, 2 Weeks or a Month";
const DESCRIPTION = "Short on time? Realistic study plans for one day, three days, a week, two weeks and a month, plus the study methods that work best for exams.";

const PLANS: { id: string; title: string; steps: string[] }[] = [
  { id: "one-day", title: "If you have one day", steps: [
    "Spend 20 minutes listing the topics that carry the most marks, using the official outline or syllabus.",
    "Do a short set of practice questions first to find what you don't know, then study only those gaps.",
    "Work in 45-minute blocks with 10-minute breaks. Test yourself at the end of each block.",
    "Stop at a reasonable time and sleep. A rested brain recalls more than an exhausted one.",
  ] },
  { id: "three-days", title: "If you have three days", steps: [
    "Day 1: take a timed practice test and rank topics by weakness and weight.",
    "Day 2: study your weakest high-weight topics, with practice questions after each one.",
    "Day 3: mixed practice questions in the morning; review mistakes and key facts in the afternoon. Light review only in the evening.",
  ] },
  { id: "one-week", title: "If you have a week", steps: [
    "Day 1: diagnostic practice test and a day-by-day plan.",
    "Days 2–5: one or two topics a day, starting with the largest. End each day with questions on that day's topics and a few from earlier days.",
    "Day 6: a full-length timed practice test under exam conditions.",
    "Day 7: review the practice test and your notes on mistakes, then rest.",
  ] },
  { id: "two-weeks", title: "If you have two weeks", steps: [
    "Week 1: cover every topic once, in order of weight, with practice questions after each.",
    "Week 2: mixed practice sets each day, one full-length practice test mid-week, and targeted review of weak areas.",
    "Keep a running list of facts and question types you get wrong, and review it daily.",
  ] },
  { id: "one-month", title: "If you have a month", steps: [
    "Week 1: diagnostic test, schedule and the first big topics.",
    "Weeks 2–3: the remaining topics, with spaced review of earlier ones and a practice test each weekend.",
    "Week 4: full-length practice tests, error review and rest before exam day.",
  ] },
];

const FAQS = [
  { q: "What is the best way to study for an exam?", a: "Test yourself rather than rereading. Practice questions and recall from memory (retrieval practice), spread over several days (spaced repetition), are among the most effective study methods." },
  { q: "Can I prepare for an exam in one day?", a: "You can improve your score by focusing on high-weight topics and practising questions, but one day is rarely enough for a professional or licensing exam. If your exam allows it, consider rescheduling to give yourself more time." },
  { q: "Is it better to study all night or sleep?", a: "Sleep. Sleep helps your brain consolidate what you've learned, and tiredness slows recall and reasoning on exam day." },
  { q: "How many practice questions should I do?", a: "Enough to cover every topic and reveal patterns in your mistakes. Reviewing why you got each question wrong matters more than the total number." },
  { q: "How do I stop panicking before an exam?", a: "Have a plan, practise under timed conditions so the format feels familiar, and use slow breathing if you feel anxious. Knowing the rules and logistics in advance also helps." },
];

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ${YVO_BRAND.name}` },
  description: DESCRIPTION,
  keywords: ["how to study for an exam", "how to study for an exam in one day", "how to study for an exam in a week", "how to study for an exam in 2 weeks", "exam study plan", "exam preparation tips"],
  alternates: { canonical: PATH },
  openGraph: { type: "article", title: TITLE, description: DESCRIPTION, url: PATH },
};

export default function HowToStudyPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Exams", path: "/exams" }, { name: "How to study for an exam", path: PATH }])} />
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: TITLE, description: DESCRIPTION, dateModified: UPDATED, author: { "@type": "Organization", name: YVO_BRAND.name }, publisher: { "@type": "Organization", name: YVO_BRAND.name }, mainEntityOfPage: absoluteUrl(PATH) }} />

      <section className="exam-hero compact">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/exams">Exams</Link></li><li aria-current="page">How to study for an exam</li></ol></nav>
          <h1>How to study for an exam <span>in the time you have</span></h1>
          <p className="lead">Whether your exam is tomorrow or next month, a clear plan and the right study methods make the biggest difference.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap hub-body">
          <nav className="content-card toc" aria-label="Study plans">
            <b>Jump to your plan</b>
            <ol>{PLANS.map((p) => <li key={p.id}><a href={`#${p.id}`}>{p.title}</a></li>)}</ol>
          </nav>

          <article className="content-card">
            <h2>Study methods that work</h2>
            <ul>
              <li><b>Test yourself.</b> Answering practice questions and recalling facts from memory beats rereading notes.</li>
              <li><b>Space it out.</b> Short sessions over several days stick better than one long session.</li>
              <li><b>Mix topics.</b> Mixed practice sets train you to recognise which method each question needs.</li>
              <li><b>Learn from mistakes.</b> For every wrong answer, write down why the right answer is right.</li>
              <li><b>Practise the format.</b> Timed practice under exam conditions builds pace and reduces surprises.</li>
              <li><b>Sleep.</b> Sleep helps memory. Don&apos;t trade it for an all-nighter.</li>
            </ul>
          </article>

          {PLANS.map((p) => (
            <article className="content-card" id={p.id} key={p.id}>
              <h2>{p.title}</h2>
              <ol>{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </article>
          ))}

          <article className="content-card">
            <h2>Find your exam&apos;s plan</h2>
            <p>Every <Link href="/exams#exams">exam guide</Link> includes a study timeline and the official topic weights, and most have <Link href="/exams#practice">free practice questions</Link> with explanations. If you&apos;d like a personal plan built around your exam date, <Link href="/exams#tutoring">talk to a tutor</Link>.</p>
            <p>Failed before? Read <Link href="/exams/failed-exam-retake-plan">how to plan your retake</Link>.</p>
          </article>

          <div>
            <div className="section-head" style={{ marginBottom: 16 }}><div><div className="eyebrow">FAQs</div><h2 style={{ fontSize: 26 }}>Studying for exams</h2></div></div>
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
