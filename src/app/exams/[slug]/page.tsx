import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { examPath, exams, getCategory, getExam, serviceItems } from "@/lib/yvoexams/catalogue";
import { getGuide, isIndexable, type ExamGuide } from "@/lib/yvoexams/guides";
import { getBank, practicePath } from "@/lib/yvoexams/learning";
import { INTAKE, PROGRAMME, YVO_BRAND, clip, examKeywords } from "@/lib/yvoexams/config";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/config/site";
import { categoryPath, guideTitle } from "@/lib/yvoexams/seo";
import { examPhoto } from "@/lib/yvoexams/exam-photos";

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
  const guide = getGuide(exam);
  const photo = examPhoto(exam.slug);
  const title = guide ? `${guideTitle(exam.name)} | ${YVO_BRAND.name}` : `${exam.name} Exam Preparation | ${YVO_BRAND.name}`;
  const description = clip(guide
    ? `Help preparing for the proctored ${exam.name} exam. ${guide.summary}`
    : `Prepare for the proctored ${exam.name} (${exam.note.toLowerCase()}) with practice questions, mock exams, a personal study plan and expert tutoring.`);
  return {
    title: { absolute: title },
    description,
    keywords: examKeywords(exam.name),
    alternates: { canonical: examPath(exam) },
    // Kept out of search results until a named subject expert has reviewed the guide.
    robots: isIndexable(exam) ? undefined : { index: false, follow: true },
    openGraph: { type: "website", title, description, url: examPath(exam), ...(photo ? { images: [{ url: photo.share, width: 1200, height: 630, alt: `${exam.name} exam guide` }] } : {}) },
    ...(photo ? { twitter: { card: "summary_large_image", title, description, images: [photo.share] } } : {}),
  };
}

const Paras = ({ items }: { items: string[] }) => <>{items.map((p) => <p key={p}>{p}</p>)}</>;
const List = ({ items }: { items: string[] }) => <ul>{items.map((p) => <li key={p}>{p}</li>)}</ul>;

function GuideSections({ name, g }: { name: string; g: ExamGuide }) {
  const toc: [string, string][] = [
    ["what", `What is the ${name}?`], ["format", "Format at a glance"], ...(g.blueprint ? [["blueprint", "What's tested"] as [string, string]] : []),
    ["eligibility", "Eligibility"], ["scoring", "Scoring"], ...(g.retakes || g.fees ? [["fees", "Fees and retakes"] as [string, string]] : []),
    ["prepare", "How to prepare"], ["sources", "Official sources"],
  ];
  return (
    <>
      <nav className="content-card toc" aria-label="On this page">
        <b>On this page</b>
        <ol>{toc.map(([id, t]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}</ol>
      </nav>

      {g.changes?.length ? (
        <div className="notice-card changes" role="note"><b>Recent and upcoming changes</b><List items={g.changes} /></div>
      ) : null}

      <article className="content-card" id="what">
        <h2>What is the {name}?</h2>
        <Paras items={g.whatItIs} />
        <p>Administered by <a href={g.administeredBy.url} rel="noopener" target="_blank" className="inline-link">{g.administeredBy.name} ↗</a>.</p>
        <h3>Who takes it</h3>
        <Paras items={g.whoTakesIt} />
      </article>

      <article className="content-card" id="format">
        <h2>{name} format at a glance</h2>
        <dl className="facts">{g.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
        {g.delivery ? <Paras items={g.delivery} /> : null}
      </article>

      {g.blueprint ? (
        <article className="content-card" id="blueprint">
          <h2>{g.blueprint.title}</h2>
          <p>{g.blueprint.note}</p>
          <table className="blueprint">
            <thead><tr><th scope="col">Area</th><th scope="col">Share of exam</th></tr></thead>
            <tbody>{g.blueprint.rows.map((r) => <tr key={r.area}><td>{r.area}</td><td>{r.weight ?? "—"}</td></tr>)}</tbody>
          </table>
        </article>
      ) : null}

      <article className="content-card" id="eligibility">
        <h2>Eligibility and registration</h2>
        <List items={g.eligibility} />
      </article>

      <article className="content-card" id="scoring">
        <h2>How the {name} is scored</h2>
        <List items={g.scoring} />
      </article>

      {g.retakes || g.fees ? (
        <article className="content-card" id="fees">
          <h2>Fees and retakes</h2>
          {g.fees ? (<><h3>Fees</h3><List items={g.fees} /></>) : null}
          {g.retakes ? (<><h3>Retakes</h3><List items={g.retakes} /></>) : null}
        </article>
      ) : null}

      <article className="content-card" id="prepare">
        <h2>How to prepare for the {name}</h2>
        <h3>Where candidates struggle</h3>
        <List items={g.challenges} />
        <h3>Strategies that work</h3>
        <List items={g.strategy} />
        <h3>A sample study timeline</h3>
        <ol className="timeline">{g.timeline.map((t) => <li key={t.phase}><b>{t.phase}</b><span>{t.focus}</span></li>)}</ol>
      </article>

      <article className="content-card" id="sources">
        <h2>Official sources</h2>
        <ul>{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="inline-link">{s.name} ↗</a></li>)}</ul>
        <p className="reviewed">
          {g.reviewedBy && g.lastReviewed ? `Reviewed by ${g.reviewedBy} on ${g.lastReviewed}. ` : ""}
          Exam bodies change their rules, so always confirm details with them before you register.
        </p>
      </article>
    </>
  );
}

export default async function ExamPage({ params }: PageProps<"/exams/[slug]">) {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) notFound();
  const category = getCategory(exam.field);
  const related = exams.filter((e) => e.field === exam.field && e.slug !== exam.slug).slice(0, 6);
  const g = getGuide(exam);
  const bank = getBank(exam.slug);
  const photo = examPhoto(exam.slug);
  // Students often search for free practice; answer that on every guide with a bank.
  const faqs = g ? [...g.faqs, ...(bank ? [{
    q: `Where can I practise ${exam.name} questions for free?`,
    a: `Our free ${exam.name} practice page has ${bank.questions.length} original questions with an explanation for every answer option, in tutor, timed, custom and diagnostic modes.`,
  }] : [])] : [];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: "Exams", path: "/exams" },
        { name: exam.field, path: categoryPath(exam.field) },
        { name: exam.name, path: examPath(exam) },
      ])} />
      {faqs.length ? <JsonLd data={faqJsonLd(faqs)} /> : null}
      {g ? <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: guideTitle(exam.name),
        description: g.summary,
        dateModified: g.lastReviewed ?? g.verifiedOn,
        author: { "@type": "Organization", name: g.reviewedBy ?? YVO_BRAND.name },
        publisher: { "@type": "Organization", name: YVO_BRAND.name },
        mainEntityOfPage: absoluteUrl(examPath(exam)),
        about: { "@type": "Thing", name: exam.name, description: exam.note },
      }} /> : null}

      <section className={photo ? "exam-hero has-photo" : "exam-hero"}>
        {photo ? (
          <div className="exam-photo">
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 760px) 100vw, 62vw" fetchPriority="high" />
          </div>
        ) : null}
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/exams">Exams</Link></li>
              <li><Link href={categoryPath(exam.field)}>{exam.field}</Link></li>
              <li aria-current="page">{exam.name}</li>
            </ol>
          </nav>
          <div className="eyebrow">{category.icon} {g ? "Exam guide" : "Your preparation hub"} · {exam.field}</div>
          <h1>{exam.name} <span>{g ? "exam guide" : "preparation"}</span></h1>
          <p className="lead">{g ? g.summary : `${exam.note}. Choose the services you need and build a preparation pathway around your exam, level and target date.`}</p>
          <div className="actions">
            {bank ? <Link className="btn hero-primary" href={practicePath(exam.slug)}>Start free practice <span aria-hidden="true">→</span></Link> : null}
            <button className={bank ? "btn secondary" : "btn hero-primary"} type="button" data-enquire data-interest="programme" data-exam={exam.name}>Talk to an Expert{bank ? "" : " →"}</button>
            {!bank ? <button className="btn secondary" type="button" data-enquire data-interest="tutoring" data-exam={exam.name}>Book tutoring</button> : null}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap exam-layout">
          <div style={{ display: "grid", gap: 22, minWidth: 0 }}>
            {bank ? (
              <div className="content-card practice-cta">
                <div>
                  <div className="eyebrow">Free practice · {bank.questions.length} questions</div>
                  <h2>Practise {exam.name} questions now</h2>
                  <p>{bank.approach}</p>
                  <p className="form-hint">Tutor, timed, custom, diagnostic and weak-area modes. No account needed; your progress is saved on this device.</p>
                </div>
                <Link className="btn" href={practicePath(exam.slug)}>Start practising →</Link>
              </div>
            ) : null}

            {g ? <GuideSections name={exam.name} g={g} /> : (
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

            {faqs.length ? (
              <div>
                <div className="section-head" style={{ marginBottom: 16 }}><div><div className="eyebrow">FAQs</div><h2 style={{ fontSize: 26 }}>{exam.name} questions</h2></div></div>
                <div className="faq-list">
                  {faqs.map((f) => (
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
            <div className="section-head"><div><div className="eyebrow">Related exams</div><h2>More {exam.field} exams</h2></div><p><Link href={categoryPath(exam.field)}>See all {exam.field} exams →</Link></p></div>
            <div className="related-grid">
              {related.map((e) => (
                <Link key={e.slug} href={examPath(e)} className="exam">
                  <div className="exam-top"><span className="tag">{e.tag}</span><span className="field">{e.field}</span></div>
                  <h3>{e.name}</h3>
                  <p>{e.note}</p>
                  <div className="exam-foot"><span>{getBank(e.slug) ? "Guide + free practice" : "View all services"}</span><b>Explore ↗</b></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
