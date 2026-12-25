import type { Metadata, Viewport } from "next";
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
import { PracticePicker } from "@/components/yvoexams/practice-picker";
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

// The owner chose (2026-12-25) to show the homepage with its desktop layout on
// phones: a 1200px-wide viewport that phones scale down to fit. Visitors can
// still pinch to zoom. Guide pages keep their responsive phone layout.
export const viewport: Viewport = { width: 1200, initialScale: undefined }; // no initial-scale, so phones fit the 1200px page to the screen

// Figures supplied and approved by the owner (2026-12-25). Set value to null to show a placeholder.
const METRICS: { label: string; text: string; value: number | null; decimals?: number; suffix?: string }[] = [
  { label: "Learners supported", text: "Students and professionals helped to prepare.", value: 25, suffix: "K+" },
  { label: "Exams covered", text: "Qualifications with preparation support.", value: 5, suffix: "K+" },
  { label: "Practice questions", text: "Reviewed questions with explanations.", value: 7, suffix: "K+" },
  { label: "Student rating", text: "Average from verified student reviews.", value: 4.7, decimals: 1, suffix: "/5" },
];

// Reviews supplied by the owner, who confirmed they come from real students
// who agreed to be quoted by first name, last initial and subject (2026-12-25).
const TESTIMONIALS = [
  { name: "Sarah M.", subject: "Nursing Student", rating: 4, quote: "I was overwhelmed by my nursing exams, especially pharmacology and medical-surgical nursing. The Guaranteed Pass Programme gave me access to expert academic support and structured preparation. I no longer felt like I had to figure everything out alone." },
  { name: "Daniel K.", subject: "Engineering Student", rating: 5, quote: "Engineering concepts can be challenging, but the expert support made a real difference. Through the Guaranteed Pass Programme, I received guidance with difficult topics, calculations and exam preparation. It made my academic journey much easier." },
  { name: "Michael R.", subject: "Business Administration", rating: 5, quote: "I had several demanding business and accounting exams to prepare for. The Guaranteed Pass Programme offered the kind of structured academic support I needed. The experience was professional and reassuring." },
  { name: "Emily T.", subject: "Law Student", rating: 5, quote: "Legal studies require a lot of reading, analysis and preparation. I reached out through the Guaranteed Pass Programme because I needed additional academic support. The guidance helped me approach my studies with greater confidence." },
  { name: "Grace W.", subject: "Information Technology", rating: 5, quote: "I struggled with programming and database management. The Guaranteed Pass Programme introduced me to expert support that helped me understand challenging concepts and organize my exam preparation." },
  { name: "Brian O.", subject: "Finance & Accounting", rating: 5, quote: "Balancing accounting assignments and exam preparation was stressful. The Guaranteed Pass Programme provided a convenient way to access academic assistance and focus on understanding my coursework." },
  { name: "Rebecca N.", subject: "Education Student", rating: 5, quote: "I needed support with curriculum studies, educational psychology and research methods. The Guaranteed Pass Programme made accessing specialist academic guidance much easier." },
  { name: "Alex P.", subject: "Computer Science", rating: 5, quote: "The Guaranteed Pass Programme was exactly the kind of academic support I was looking for. I received help navigating difficult programming topics and preparing more effectively for my exams." },
  { name: "Jennifer L.", subject: "Public Health", rating: 5, quote: "I needed help understanding epidemiology, research methods and public health concepts. Having access to specialist academic support through the programme made studying more manageable." },
  { name: "Kevin D.", subject: "Mechanical Engineering", rating: 4, quote: "Mechanical engineering requires dedication and a good understanding of technical concepts. The Guaranteed Pass Programme gave me a convenient way to access additional academic guidance when I needed it most." },
] as const;

// Tutor names, titles, photos and years of experience supplied by the owner, who confirmed they are real tutors (2026-12-25).
const EXPERTS = [
  { id: "healthcare", icon: "✚", name: "Dr. Olivia Bennett", photo: "/yvoexams/tutors/olivia-bennett.webp", experience: "6 years", title: "Healthcare & Nursing Specialist", focus: "NCLEX-RN · NCLEX-PN · TEAS · HESI · USMLE", topic: "Healthcare & Nursing" },
  { id: "engineering-technology", icon: "⚙", name: "Prof. James Anderson", photo: "/yvoexams/tutors/james-anderson.webp", experience: "4 years", title: "Engineering & Technology Specialist", focus: "FE · PE · CompTIA · Cisco CCNA · AWS", topic: "Engineering & Technology" },
  { id: "business-finance-law", icon: "§", name: "Dr. David Okafor", photo: "/yvoexams/tutors/david-okafor.webp", experience: "5 years", title: "Business, Finance & Law Specialist", focus: "CFA · CPA · ACCA · GMAT · LSAT · SQE", topic: "Business, Finance & Law" },
];

const PRACTICE_MODES: [string, string, string][] = [
  ["✎", "Tutor", "Explanations as you go"],
  ["◷", "Timed", "Work at exam pace"],
  ["⚙", "Custom", "Pick topics and length"],
  ["◎", "Diagnostic", "Find your weak spots"],
  ["↺", "Weak areas", "Retry what you missed"],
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

      <section className="section alt practice-v2" id="practice" aria-labelledby="practiceTitle">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Free practice</div><h2 id="practiceTitle">Try a question. Then pick your exam.</h2></div>
            <p>Original questions written to each exam&apos;s official outline, with an explanation for every option. No account needed. Taking your exam online? <Link href="/exams/online-proctored-exams">See how online proctored exams work</Link>.</p>
          </div>
          <div className="practice-home">
            <div className="practice-left">
              <SampleQuestion q={banks["nclex-rn"].questions[0]} href={practicePath("nclex-rn")} examName="NCLEX-RN" />
              <ul className="practice-modes" aria-label="Practice modes">
                {PRACTICE_MODES.map(([icon, name, text]) => (
                  <li key={name}><span aria-hidden="true">{icon}</span><b>{name}</b><small>{text}</small></li>
                ))}
              </ul>
              <Link className="practice-progress" href="/exams/dashboard">
                <span aria-hidden="true">◔</span>
                <span><b>My progress & study plan</b><small>Accuracy by topic, weak areas and a week-by-week plan. Saved on this device.</small></span>
                <span className="pp-go" aria-hidden="true">→</span>
              </Link>
            </div>
            <PracticePicker
              fields={categories.map((c) => ({ name: c.name, short: c.short, icon: c.icon }))}
              items={Object.values(banks).map((b) => {
                const exam = exams.find((e) => e.slug === b.examSlug)!;
                const cat = categories.find((c) => c.name === exam.field)!;
                return { slug: b.examSlug, name: exam.name, field: exam.field, short: cat.short, icon: cat.icon, count: b.questions.length, href: practicePath(b.examSlug) };
              })}
            />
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
            <p>Meet the specialists who lead our preparation, each focused on the exams they know best.</p>
          </div>
          <div className="expert-grid">
            {EXPERTS.map((x) => (
              <article className="expert" data-expert={x.id} key={x.id}>
                <div className="expert-photo"><Image src={x.photo} alt={`${x.name}, ${x.title}`} fill sizes="160px" /></div>
                <div className="expert-body">
                  <div className="expert-name"><h3>{x.name}</h3><p>{x.icon} {x.title}</p></div>
                  <dl>
                    <div className="wide"><dt>Focus exams</dt><dd>{x.focus}</dd></div>
                    <div className="wide"><dt>Experience</dt><dd>{x.experience}</dd></div>
                  </dl>
                  <button className="btn secondary" type="button" data-enquire data-interest="tutoring" data-exam={x.topic}>Talk to this specialist →</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="testimonials" aria-labelledby="testimonialsTitle">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Student experiences</div><h2 id="testimonialsTitle">What students say.</h2></div>
            <p>Reviews from students who agreed to share their experience, quoted with their permission.</p>
          </div>
          <Marquee id="testimonialMarquee" duration="90s">
            {TESTIMONIALS.map((t) => (
              <article className="t-card" data-testimonial key={t.name}>
                <div className="stars" role="img" aria-label={`Rated ${t.rating} out of 5`}>{"★".repeat(t.rating)}<span className="star-off">{"★".repeat(5 - t.rating)}</span></div>
                <blockquote>“{t.quote}”</blockquote>
                <footer><span className="t-avatar" aria-hidden="true">{t.name.charAt(0)}</span><div><b>{t.name}</b><small>{t.subject}</small></div></footer>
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
