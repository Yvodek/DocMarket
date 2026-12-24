import type { Metadata } from "next";
import Link from "next/link";
import { examPath, getExam } from "@/lib/yvoexams/catalogue";
import { SEO_KEYWORDS, YVO_BRAND } from "@/lib/yvoexams/config";
import { HUB_PAGES } from "@/lib/yvoexams/seo";
import { absoluteUrl } from "@/lib/config/site";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";

// A practical guide to taking an exam with online (remote) proctoring. It answers
// the questions students search for about proctored exams, and links to the exam
// guides whose delivery sections confirm an online option.

const PATH = "/exams/online-proctored-exams";
const UPDATED = HUB_PAGES.find((p) => p.path === PATH)!.updated;
const TITLE = "Online Proctored Exams: How They Work and How to Prepare";
const DESCRIPTION = "What to expect from an online proctored exam: system checks, ID, room rules, what gets a session flagged, and how to prepare so test day goes smoothly.";

// From each exam's guide (delivery section), checked when this page was updated.
const ONLINE = ["ati-teas", "hesi-a2", "hesi-exit-exam", "cen", "gre", "gmat", "toefl-ibt", "ielts-academic", "duolingo-english-test", "ged", "praxis-core", "pmp", "prince2-foundation", "cbap", "aws-solutions-architect", "comptia-network-plus", "cisa", "series-7", "cpc", "aws-cloud-practitioner"];
const CENTRE_ONLY = ["act", "lsat", "pte-academic", "mccqe-part-1", "ccrn-adult", "aswb", "c1-advanced"];

const FAQS = [
  { q: "What is a proctored exam?", a: "A proctored exam is supervised to make sure the rules are followed. The supervisor, called a proctor or invigilator, can be in the room at a test centre or watch online through your webcam and microphone." },
  { q: "How does online proctoring work?", a: "You take the exam on your own computer while a live proctor, a recording or software monitors your webcam, microphone and screen. You usually show your ID and scan your room before you start." },
  { q: "Can online proctors see my screen?", a: "Usually, yes. Most online proctoring software records or shares your screen and blocks other programs while the exam is open." },
  { q: "What happens if my internet drops during an online exam?", a: "Most providers let you reconnect, and a proctor may contact you. Rules differ, so read your exam's policy before test day and use a wired connection if you can." },
  { q: "Can I take a break during an online proctored exam?", a: "Only if your exam allows scheduled breaks. Leaving the camera view at any other time can end your session." },
  { q: "What gets an online exam flagged?", a: "Common reasons include another person in the room, looking away from the screen for long periods, talking, using a phone or notes, and other programs running. Each exam publishes its own rules." },
  { q: "Is an online proctored exam easier than a test centre exam?", a: "No. The questions, timing and scoring are usually the same. The difference is where you take it and how you're supervised." },
];

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ${YVO_BRAND.name}` },
  description: DESCRIPTION,
  keywords: ["online proctored exam", "what is a proctored exam", "how does online proctoring work", "proctored exam rules", "remote proctored exam tips", ...SEO_KEYWORDS.slice(0, 2)],
  alternates: { canonical: PATH },
  openGraph: { type: "article", title: TITLE, description: DESCRIPTION, url: PATH },
};

function ExamLinks({ slugs }: { slugs: string[] }) {
  return (
    <ul className="hub-links">
      {slugs.map((s) => getExam(s)).filter((e) => e !== undefined).map((e) => (
        <li key={e.slug}><Link href={examPath(e)}>{e.name}</Link></li>
      ))}
    </ul>
  );
}

export default function OnlineProctoredExamsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Exams", path: "/exams" }, { name: "Online proctored exams", path: PATH }])} />
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: TITLE,
        description: DESCRIPTION,
        dateModified: UPDATED,
        author: { "@type": "Organization", name: YVO_BRAND.name },
        publisher: { "@type": "Organization", name: YVO_BRAND.name },
        mainEntityOfPage: absoluteUrl(PATH),
      }} />

      <section className="exam-hero compact">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol><li><Link href="/exams">Exams</Link></li><li aria-current="page">Online proctored exams</li></ol>
          </nav>
          <h1>Online proctored exams: <span>how they work</span></h1>
          <p className="lead">Many exams can now be taken from home with online supervision. Here&apos;s what to expect, how to set up, and how to avoid problems on test day.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap hub-body">
          <article className="content-card">
            <h2>What is a proctored exam?</h2>
            <p>A proctored exam is supervised so that every candidate takes it under the same conditions. At a test centre, staff supervise in person. In an online proctored exam, you take the test on your own computer and are supervised through your webcam, microphone and screen.</p>
            <p>There are three common types of online proctoring:</p>
            <ul>
              <li><b>Live proctoring:</b> a person watches in real time and can message or talk to you.</li>
              <li><b>Recorded proctoring:</b> your session is recorded and reviewed afterwards.</li>
              <li><b>Automated proctoring:</b> software flags unusual behaviour for a person to review.</li>
            </ul>
          </article>

          <article className="content-card">
            <h2>Before test day</h2>
            <ul>
              <li><b>Run the system check</b> from your exam provider on the same computer, network and room you&apos;ll use. Do it again a day or two before.</li>
              <li><b>Check your ID.</b> Your name must match your registration exactly, and the ID must be valid.</li>
              <li><b>Read the rules</b> for your exam: what&apos;s allowed on the desk, whether you can use scratch paper or a whiteboard, and whether breaks are allowed.</li>
              <li><b>Close other programs</b> and turn off notifications, VPNs and automatic updates.</li>
              <li><b>Use a wired connection</b> if you can, and ask others at home not to stream or download during your exam.</li>
            </ul>
          </article>

          <article className="content-card">
            <h2>Setting up your room</h2>
            <ul>
              <li>Choose a quiet, private room with a door you can close.</li>
              <li>Clear your desk completely, apart from anything your exam explicitly allows.</li>
              <li>Make sure your face is well lit and fully visible to the camera.</li>
              <li>Keep your phone out of reach but nearby if the proctor may need to contact you by phone; check your exam&apos;s rules.</li>
              <li>Be ready to show the room, desk and under the desk with your webcam during check-in.</li>
            </ul>
          </article>

          <article className="content-card">
            <h2>During the exam</h2>
            <ul>
              <li>Stay in view of the camera and keep your eyes on the screen.</li>
              <li>Don&apos;t read questions aloud or talk; some providers treat this as a rule break.</li>
              <li>Don&apos;t wear headphones, smart watches or hats unless they&apos;re allowed.</li>
              <li>If something goes wrong, use the chat or contact option to tell the proctor straight away.</li>
            </ul>
          </article>

          <article className="content-card">
            <h2>Common reasons sessions are flagged</h2>
            <p>Following the rules protects your result. Sessions are most often flagged or ended for:</p>
            <ul>
              <li>Another person entering the room or speaking.</li>
              <li>Looking away from the screen for long periods.</li>
              <li>Phones, notes or unauthorised materials in view.</li>
              <li>Other programs or extra monitors in use.</li>
              <li>Leaving the camera view outside a scheduled break.</li>
            </ul>
          </article>

          <article className="content-card">
            <h2>Accommodations</h2>
            <p>If you have a disability or health condition, you may be able to get extra time, breaks or other adjustments. Request them through your exam body well before you book, because approval can take several weeks.</p>
          </article>

          <article className="content-card">
            <h2>Exams you can take online</h2>
            <p>These exam guides confirm an online or at-home option. Availability can depend on your country or school, so check before you book.</p>
            <ExamLinks slugs={ONLINE} />
            <h3>Test-centre only</h3>
            <p>These exams are taken in person at a test centre (or are currently test-centre only):</p>
            <ExamLinks slugs={CENTRE_ONLY} />
          </article>

          <article className="content-card">
            <h2>Prepare with confidence</h2>
            <p>The best preparation for any proctored exam is knowing the content and the format. Use our <Link href="/exams#practice">free practice questions</Link> with explanations, or <Link href="/exams#tutoring">find a tutor</Link> for a personal study plan.</p>
          </article>

          <div>
            <div className="section-head" style={{ marginBottom: 16 }}><div><div className="eyebrow">FAQs</div><h2 style={{ fontSize: 26 }}>Online proctored exam questions</h2></div></div>
            <div className="faq-list">
              {FAQS.map((f) => (
                <details className="gp-terms" key={f.q}><summary>{f.q}</summary><div className="terms-body"><p style={{ margin: 0 }}>{f.a}</p></div></details>
              ))}
            </div>
          </div>
          <p className="reviewed">Updated {UPDATED}. Each exam body sets its own rules for online testing; always read the official rules for your exam before test day.</p>
        </div>
      </section>
    </>
  );
}
