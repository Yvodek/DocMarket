import type { Metadata } from "next";
import { categories, exams } from "@/lib/yvoexams/catalogue";
import { INSTITUTIONS, INSTITUTIONS_NOTICE, PROGRAMME, SEO_KEYWORDS, YVO_BRAND } from "@/lib/yvoexams/config";
import { HeroOrbit } from "@/components/yvoexams/hero-orbit";
import { FIELD_THUMBS, examPhoto } from "@/lib/yvoexams/exam-photos";
import Image from "next/image";

// Photos that fade behind the homepage hero, one field each (7s apart, 42s loop).
const HERO_SLIDES = ["usmle-step-2-ck", "pe-exam", "lsat", "cfa", "cisco-ccna", "ielts-academic"];
import { CatalogueExplorer } from "@/components/yvoexams/catalogue-explorer";
import { CountUp, MarqueeToggle } from "@/components/yvoexams/small-islands";
import { SampleQuestion } from "@/components/yvoexams/practice-engine";
import { banks, practicePath } from "@/lib/yvoexams/learning";
import Link from "next/link";
import { JsonLd } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/config/site";
import { categoryPath } from "@/lib/yvoexams/seo";

export const metadata: Metadata = {
  title: { absolute: YVO_BRAND.title },
  description: YVO_BRAND.description,
  keywords: SEO_KEYWORDS,
  alternates: { canonical: "/exams" },
  openGraph: {
    type: "website",
    title: YVO_BRAND.title,
    description: "Expert-led preparation for proctored exams: realistic practice and a clear plan for the exams that move your future forward.",
    url: "/exams",
  },
};

// Verified figures only. Leave value as null until there is evidence behind it.
const METRICS: { label: string; text: string; value: number | null; decimals?: number; suffix?: string }[] = [
  { label: "Learners supported", text: "Students and professionals helped to prepare.", value: null, suffix: "+" },
  { label: "Exams covered", text: "Qualifications with preparation support.", value: null, suffix: "+" },
  { label: "Practice questions", text: "Reviewed questions with explanations.", value: null, suffix: "+" },
  { label: "Student rating", text: "Average from verified student reviews.", value: null, decimals: 1, suffix: "/5" },
];

const TESTIMONIALS = [
  ["about their preparation and learning experience.", "Healthcare"],
  ["about working with a specialist and following a study plan.", "Engineering"],
  ["about practice questions and mock exams.", "Finance"],
  ["about feedback and progress tracking.", "Technology"],
  ["about the overall exam experience.", "Law"],
  ["about language exam preparation.", "Language"],
] as const;

const EXPERTS = [
  { id: "healthcare", icon: "✚", title: "Healthcare & Nursing Specialist", focus: "NCLEX-RN · NCLEX-PN · TEAS · HESI · USMLE", topic: "Healthcare & Nursing" },
  { id: "engineering-technology", icon: "⚙", title: "Engineering & Technology Specialist", focus: "FE · PE · CompTIA · Cisco CCNA · AWS", topic: "Engineering & Technology" },
  { id: "business-finance-law", icon: "§", title: "Business, Finance & Law Specialist", focus: "CFA · CPA · ACCA · GMAT · LSAT · SQE", topic: "Business, Finance & Law" },
];

const TERMS_PENDING = [
  "Eligibility and participation", "Attendance and engagement requirements", "Exam scheduling",
  "Postponement and cancellation", "No-show arrangements", "Retake arrangements",
  "Acceptable evidence of passing", "Deposit refunds and cancellations", "Conditions for paying the final balance",
];

function Marquee({ id, duration, children }: { id?: string; duration: string; children: React.ReactNode[] }) {
  // Items are rendered twice (second copy hidden from assistive tech) so the
  // right-to-left loop is seamless without client-side cloning.
  return (
    <div className="marquee" id={id} style={{ "--marquee-duration": duration } as React.CSSProperties}>
      <div className="marquee-track">
        {children}
        {children.map((child, i) => <div key={`clone-${i}`} className="is-clone" aria-hidden="true" style={{ display: "contents" }}>{child}</div>)}
      </div>
    </div>
  );
}

export default function YvoExamsHome() {
  const examCards = exams.map(({ slug, name, field, note, tag }) => ({ slug, name, field, note, tag }));

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Exam preparation guides",
        itemListElement: exams.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: `${e.name} exam guide`, url: absoluteUrl(`/exams/${e.slug}`) })),
      }} />
      <section className="hero hero-v2">
        <div className="hero-bg" aria-hidden="true">
          {HERO_SLIDES.map((slug, i) => {
            const p = examPhoto(slug);
            return p ? <span key={slug} className="hero-slide" style={{ animationDelay: `${i * 7}s` }}><Image src={p.src} alt="" fill sizes="100vw" fetchPriority={i === 0 ? "high" : "low"} /></span> : null;
          })}
        </div>
        <div className="hero-glow" />
        <div className="wrap hero-grid hero-grid-v2">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A smarter way to prepare for any exam</div>
            <h1>Make your next<br />exam your <span>breakthrough.</span></h1>
            <p className="lead">Expert-led preparation, realistic practice and a clear plan for the exams that move your future forward — wherever you are in the world.</p>
            <div className="actions">
              <button className="btn hero-primary" type="button" data-enquire data-interest="general">Start your preparation <span aria-hidden="true">↗</span></button>
              <a className="btn secondary" href="#exams">Explore all exams</a>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true">
                {["Healthcare & Nursing", "Engineering", "Law", "Information Technology"].map((n) => (
                  <span key={n} className="has-photo">{FIELD_THUMBS[n] ? <Image src={FIELD_THUMBS[n]} alt="" width={36} height={36} /> : null}</span>
                ))}
              </div>
              <div><b>One destination. Every discipline.</b><small>Healthcare · Business · Technology · Law · More</small></div>
            </div>
          </div>
          <HeroOrbit categories={categories} thumbs={FIELD_THUMBS} decor={
            <div className="hero-bubbles" aria-hidden="true">
              {["nclex-rn", "lsat", "comptia-security-plus"].map((slug, i) => {
                const p = examPhoto(slug);
                return p ? <span key={slug} className={`hero-bubble b${i + 1}`}><Image src={p.src} alt="" fill sizes="120px" /></span> : null;
              })}
            </div>
          } />
        </div>
        <div className="wrap hero-bottom">
          <div className="hero-bottom-item"><span>01</span><b>Find your exam</b><small>Across global disciplines</small></div>
          <div className="hero-bottom-item"><span>02</span><b>Get a clear plan</b><small>Built around your goals</small></div>
          <div className="hero-bottom-item"><span>03</span><b>Prepare with experts</b><small>Practice, feedback and support</small></div>
          <a href="#how" className="hero-bottom-link">See how it works <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section className="metrics" id="metrics" aria-labelledby="metricsTitle">
        <div className="wrap">
          <h2 className="sr-only" id="metricsTitle">Platform figures</h2>
          <div className="metric-grid">
            {METRICS.map((m) => (
              <div className="metric" key={m.label}>
                {m.value === null ? <span className="metric-value">—</span> : <CountUp value={m.value} decimals={m.decimals} suffix={m.suffix} />}
                <b>{m.label}</b>
                <p>{m.text}</p>
                {m.value === null && <span className="placeholder-note">Placeholder · verified figure pending</span>}
              </div>
            ))}
          </div>
          <p className="metrics-foot">We only publish figures we can substantiate. These will be filled in with verified platform data.</p>
        </div>
      </section>

      <section className="trusted" aria-labelledby="trustedTitle">
        <div className="wrap">
          <h2 className="trusted-label" id="trustedTitle">We work with students from schools such as</h2>
          <Marquee duration="40s">
            {INSTITUTIONS.map((name) => <div className="logo-chip school-chip" key={name}><span aria-hidden="true">🎓</span>{name}</div>)}
          </Marquee>
          <p className="trusted-note" id="institutionsNotice"><b>Not affiliated:</b> {INSTITUTIONS_NOTICE}</p>
        </div>
      </section>

      <CatalogueExplorer categories={categories} exams={examCards} />
      <nav className="wrap browse-fields" aria-label="Browse exams by field" style={{ margin: "-44px auto 44px" }}>
        <span>Browse by field:</span>
        {categories.map((c) => <Link key={c.name} href={categoryPath(c.name)}>{c.short}</Link>)}
      </nav>

      <section className="section alt" id="practice" aria-labelledby="practiceTitle">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Free practice</div><h2 id="practiceTitle">Practise like it&apos;s exam day.</h2></div>
            <p>Original questions written to each exam&apos;s official outline, with an explanation for every option. Tutor, timed, custom, diagnostic and weak-area modes. No account needed. Taking your exam online? <Link href="/exams/online-proctored-exams">See how online proctored exams work</Link>.</p>
          </div>
          <div className="practice-home">
            <SampleQuestion q={banks["nclex-rn"].questions[0]} href={practicePath("nclex-rn")} examName="NCLEX-RN" />
            <div className="practice-cards">
              {Object.values(banks).map((b) => {
                const exam = exams.find((e) => e.slug === b.examSlug)!;
                return (
                  <Link key={b.examSlug} className="exam" href={practicePath(b.examSlug)}>
                    <div className="exam-top"><span className="tag">{exam.field}</span><span className="field">{b.questions.length} questions</span></div>
                    <h3>{exam.name}</h3>
                    <p>{b.topics.length} topics · {b.approach.split(".")[0]}.</p>
                    <div className="exam-foot"><span>Guide + practice</span><b>Start ↗</b></div>
                  </Link>
                );
              })}
              <Link className="exam" href="/exams/dashboard">
                <div className="exam-top"><span className="tag">Your progress</span></div>
                <h3>My progress & study plan</h3>
                <p>See accuracy by topic, your weak areas and a week-by-week plan to your exam date.</p>
                <div className="exam-foot"><span>Saved on this device</span><b>Open ↗</b></div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="guaranteed-pass" aria-labelledby="gpTitle">
        <div className="wrap">
          <div className="gp-feature">
            <div>
              <div className="eyebrow">Guaranteed Pass Programme · every exam, every discipline</div>
              <h2 id="gpTitle" tabIndex={-1}>LET AN EXPERT HANDLE YOUR HASSLE.</h2>
              <p className="gp-lead">A structured, expert-led preparation programme for any exam in any discipline. Your specialist takes care of the planning, materials and guidance so you can put your energy into learning and arrive on exam day ready.</p>
              <ul className="gp-benefits">
                <li>Dedicated specialist support</li><li>Structured study planning</li>
                <li>Exam-specific preparation</li><li>Practice questions and mock exams</li>
                <li>Feedback and progress monitoring</li><li>Guidance on challenging topics</li>
              </ul>
              <div className="actions" style={{ marginTop: 0 }}>
                <button className="btn" type="button" data-enquire data-interest="programme">Talk to an Expert <span aria-hidden="true">→</span></button>
                <a className="btn secondary" href="#gp-terms">Read the programme terms</a>
              </div>
            </div>
            <div className="programme-card">
              <div className="programme-top">
                <div><div className="eyebrow">Total programme fee</div><p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>One price for any exam</p></div>
                <div className="programme-price">${PROGRAMME.total}</div>
              </div>
              <div className="price-rows">
                <div className="price-row"><div><span>Deposit to begin</span><small>Paid after your expert briefing</small></div><b>${PROGRAMME.deposit}</b></div>
                <div className="price-row"><div><span>Balance after you pass</span><small>With acceptable official evidence</small></div><b>${PROGRAMME.balance}</b></div>
              </div>
              <p className="gp-fine">You pay the ${PROGRAMME.balance} balance only after you pass and show acceptable official evidence of your result, as set out in the programme terms. You&apos;ll get the full terms before you pay anything.</p>
              <button className="btn" type="button" data-enquire data-interest="programme">Talk to an Expert <span aria-hidden="true">→</span></button>
            </div>
          </div>
          <ol className="gp-steps" aria-label="How the programme works">
            <li><span className="pill">01</span><b>Talk to an expert</b><p>Tell us your exam, timeline and where you need help.</p></li>
            <li><span className="pill">02</span><b>Expert briefing</b><p>We confirm the programme suits your exam and goals.</p></li>
            <li><span className="pill">03</span><b>Agree terms &amp; pay ${PROGRAMME.deposit}</b><p>Review the full terms, then pay the deposit to start.</p></li>
            <li><span className="pill">04</span><b>Prepare with your specialist</b><p>Follow your plan with practice, feedback and support.</p></li>
            <li><span className="pill">05</span><b>Pass, then pay ${PROGRAMME.balance}</b><p>Share your official result to settle the balance.</p></li>
          </ol>
          <details className="gp-terms" id="gp-terms">
            <summary>Programme terms: summary</summary>
            <div className="terms-body">
              <p>The Guaranteed Pass Programme is an exam preparation and expert support service. We do not control any exam body, and no one can guarantee a result that is decided independently by that body. The programme name refers to the payment plan: you pay the ${PROGRAMME.balance} balance only after you pass and show acceptable official evidence.</p>
              <p>The full terms will cover the items below. You will see and agree to them before you pay a deposit.</p>
              <ul className="terms-list">
                {TERMS_PENDING.map((t) => <li key={t}>{t} <em>Being finalised</em></li>)}
              </ul>
              <div className="guarantee-note"><b>Our standards:</b> we support legitimate preparation and learning. Your success is our goal.</div>
            </div>
          </details>
        </div>
      </section>

      <section className="section alt" id="how">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">A complete learning journey</div><h2>Prepare with a plan, not guesswork.</h2></div>
            <p>Study independently, get help from a tutor and use your results to decide what to work on next.</p>
          </div>
          <div className="three">
            <article className="info"><div className="ico">▤</div><h3>Practise with purpose</h3><p>Question banks, timed mock exams, worked explanations, flashcards and revision plans tailored to each examination.</p></article>
            <article className="info"><div className="ico">♙</div><h3>Learn with an expert</h3><p>Compare tutor profiles, qualifications, specialties, languages and availability before booking a session.</p></article>
            <article className="info"><div className="ico">▥</div><h3>Understand your progress</h3><p>Review scores, identify weaker topics and focus your next study sessions where they matter most.</p></article>
          </div>
        </div>
      </section>

      <section className="section" id="tutoring" aria-labelledby="expertsTitle">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Meet our experts</div><h2 id="expertsTitle">Specialists for every discipline.</h2></div>
            <p>Each specialist&apos;s name, qualifications and experience are published only after they&apos;ve been verified.</p>
          </div>
          <div className="expert-grid">
            {EXPERTS.map((x) => (
              <article className="expert" data-expert={x.id} key={x.id}>
                <div className="expert-top"><div className="expert-avatar" aria-hidden="true">{x.icon}</div><div><h3>{x.title}</h3><p>Name to be confirmed</p></div></div>
                <span className="placeholder-note">Profile placeholder · awaiting verified details</span>
                <dl>
                  <div><dt>Focus exams</dt><dd>{x.focus}</dd></div>
                  <div><dt>Qualifications</dt><dd>Pending verification</dd></div>
                  <div><dt>Experience</dt><dd>Pending verification</dd></div>
                </dl>
                <button className="btn secondary" type="button" data-enquire data-interest="tutoring" data-exam={x.topic}>Talk to this specialist →</button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="testimonials" aria-labelledby="testimonialsTitle">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Student experiences</div><h2 id="testimonialsTitle">What students say.</h2></div>
            <p>We publish only genuine reviews from students who have given permission. These cards are placeholders until then.</p>
          </div>
          <Marquee id="testimonialMarquee" duration="60s">
            {TESTIMONIALS.map(([about, field]) => (
              <article className="t-card" key={field}>
                <div className="stars" aria-label="Rating pending verification">★★★★★</div>
                <blockquote>Placeholder for a verified student testimonial {about}</blockquote>
                <footer><span className="t-avatar" aria-hidden="true">?</span><div><b>Student name pending permission</b><small>{field} exam · placeholder</small></div></footer>
              </article>
            ))}
          </Marquee>
          <div className="marquee-controls"><MarqueeToggle target="testimonialMarquee" label="testimonials" /></div>
        </div>
      </section>

      <section className="section" id="resources">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Designed for different exam journeys</div><h2>More than a question bank.</h2></div>
            <p>Each exam pathway can have its own syllabus map, question styles, scoring rules and study resources.</p>
          </div>
          <div className="three">
            <article className="info"><div className="ico">◎</div><h3>Exam-specific resources</h3><p>Study notes, topic breakdowns, flashcards and curated revision materials for the qualification you are pursuing.</p></article>
            <article className="info"><div className="ico">✦</div><h3>Personalised study plans</h3><p>Build a study routine around your exam date, current confidence and topics that need more attention.</p></article>
            <article className="info"><div className="ico">◇</div><h3>Global access</h3><p>Discover exam pathways from different countries and professional bodies, with relevant eligibility information.</p></article>
          </div>
        </div>
      </section>
    </>
  );
}
