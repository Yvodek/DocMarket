import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { examPath, exams, getCategory, getExam, isIndexable, serviceItems } from "@/lib/yvoexams/catalogue";
import { INTAKE, PROGRAMME, YVO_BRAND } from "@/lib/yvoexams/config";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";

// Every exam page is pre-rendered at build time. Unknown slugs reach this page and
// call notFound(), so they get the YvoExams 404 (exams/not-found.tsx). With
// dynamicParams = false they would fall through to DocMarket's [section] route.

export function generateStaticParams() {
  return exams.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/exams/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) return {};
  const title = `${exam.name} Exam Preparation | ${YVO_BRAND.name}`;
  const description = exam.content?.overview.slice(0, 155)
    ?? `Prepare for the ${exam.name} (${exam.note.toLowerCase()}) with practice questions, mock exams, a personal study plan and expert tutoring.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: examPath(exam) },
    // Unreviewed pages are useful to visitors but are kept out of search results
    // until their exam facts have been verified (see isIndexable).
    robots: isIndexable(exam) ? undefined : { index: false, follow: true },
    openGraph: { type: "website", title, description, url: examPath(exam) },
  };
}

export default async function ExamPage({ params }: PageProps<"/exams/[slug]">) {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) notFound();
  const category = getCategory(exam.field);
  const related = exams.filter((e) => e.field === exam.field && e.slug !== exam.slug).slice(0, 6);
  const c = exam.content;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: "Exams", path: "/exams" },
        { name: exam.name, path: examPath(exam) },
      ])} />
      {c?.faqs?.length ? <JsonLd data={faqJsonLd(c.faqs)} /> : null}

      <section className="exam-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/exams">Exams</Link></li>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- YvoShell turns /exams#... into a client navigation */}
              <li><a href="/exams#catalogue">{exam.field}</a></li>
              <li aria-current="page">{exam.name}</li>
            </ol>
          </nav>
          <div className="eyebrow">{category.icon} Your preparation hub · {exam.field}</div>
          <h1>{exam.name} <span>preparation</span></h1>
          <p className="lead">{exam.note}. Choose the services you need and build a preparation pathway around your exam, level and target date.</p>
          <div className="actions">
            <button className="btn hero-primary" type="button" data-enquire data-interest="programme" data-exam={exam.name}>Talk to an Expert <span aria-hidden="true">→</span></button>
            <button className="btn secondary" type="button" data-enquire data-interest="tutoring" data-exam={exam.name}>Book tutoring</button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap exam-layout">
          <div style={{ display: "grid", gap: 22 }}>
            {c ? (
              <article className="content-card">
                <h2>About the {exam.name}</h2>
                <p>{c.overview}</p>
                {c.format?.length ? (<><h2>Exam format</h2><ul>{c.format.map((f) => <li key={f}>{f}</li>)}</ul></>) : null}
                {c.eligibility ? (<><h2>Eligibility</h2><p>{c.eligibility}</p></>) : null}
                {c.official ? <p>Official information: <a href={c.official.url} rel="noopener" target="_blank" style={{ color: "var(--green)" }}>{c.official.name} ↗</a></p> : null}
                <p className="reviewed">Reviewed by {c.reviewedBy} · Last reviewed {c.lastReviewed}</p>
              </article>
            ) : (
              <div className="notice-card" role="note">
                <b>Exam guide in preparation</b>
                <p>We&apos;re compiling and verifying the official details for the {exam.name}: format, eligibility and key topics. Always confirm requirements with the official exam body. In the meantime, an expert can answer your questions.</p>
              </div>
            )}

            <div>
              <div className="section-head" style={{ marginBottom: 16 }}>
                <div><div className="eyebrow">Preparation services</div><h2 style={{ fontSize: 26 }}>Everything you need for the {exam.name}</h2></div>
              </div>
              <div className="detail-services exam-services">
                {serviceItems.map(([title, text], i) => (
                  <div className="service" key={title}><span className="pill">{String(i + 1).padStart(2, "0")}</span><b>{title}</b><p>{text}</p></div>
                ))}
              </div>
            </div>

            {c?.faqs?.length ? (
              <div>
                <div className="section-head" style={{ marginBottom: 16 }}><div><div className="eyebrow">FAQs</div><h2 style={{ fontSize: 26 }}>{exam.name} questions</h2></div></div>
                <div className="faq-list">
                  {c.faqs.map((f) => (
                    <details className="gp-terms" key={f.q}><summary>{f.q}</summary><div className="terms-body"><p style={{ margin: 0 }}>{f.a}</p></div></details>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="programme-card" aria-labelledby="examProgrammeTitle">
            <div className="programme-top">
              <div><div className="eyebrow">Available for every exam</div><h2 id="examProgrammeTitle" style={{ margin: "8px 0 2px", fontSize: 18 }}>Guaranteed Pass Programme</h2></div>
              <div className="programme-price">${PROGRAMME.total}</div>
            </div>
            <p style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 12 }}>Let an expert handle your hassle: structured preparation with a pay-after-you-pass balance.</p>
            {INTAKE.limited && INTAKE.message ? <div className="slot-alert">⏳ <b>{INTAKE.message}</b></div> : null}
            <div className="price-rows">
              <div className="price-row"><div><span>Deposit to begin</span><small>Paid after your expert briefing</small></div><b>${PROGRAMME.deposit}</b></div>
              <div className="price-row"><div><span>Balance after you pass</span><small>With acceptable official evidence</small></div><b>${PROGRAMME.balance}</b></div>
            </div>
            <button className="btn" type="button" data-enquire data-interest="programme" data-exam={exam.name}>Talk to an Expert →</button>
            <p className="gp-fine" style={{ margin: "12px 0 0" }}>The programme provides preparation and expert support. It does not control the result of an external exam.{" "}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- YvoShell turns /exams#... into a client navigation */}
              <a href="/exams#gp-terms" style={{ color: "#f0d58b" }}>Programme terms</a></p>
          </aside>
        </div>
      </section>

      {related.length ? (
        <section className="section alt">
          <div className="wrap">
            <div className="section-head"><div><div className="eyebrow">Related exams</div><h2>More {exam.field} exams</h2></div></div>
            <div className="related-grid">
              {related.map((e) => (
                <Link key={e.slug} href={examPath(e)} className="exam">
                  <div className="exam-top"><span className="tag">{e.tag}</span><span className="field">{e.field}</span></div>
                  <h3>{e.name}</h3>
                  <p>{e.note}</p>
                  <div className="exam-foot"><span>View all services</span><b>Explore ↗</b></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
