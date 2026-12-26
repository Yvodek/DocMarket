import Image from "next/image";
import Link from "next/link";
import { YVO_BRAND } from "@/lib/yvoexams/config";
import { MobileMenu } from "./small-islands";

// Absolute /exams#... links work from every YvoExams page; the shell turns them
// into smooth in-page scrolls on /exams and client navigations elsewhere.
// Popular guides, linked from every YvoExams page so students (and search engines)
// can reach them in one click.
const FOOTER_GUIDES = [
  { href: "/exams/online-proctored-exams", label: "Online proctored exams" },
  { href: "/exams/how-to-study-for-an-exam", label: "How to study for an exam" },
  { href: "/exams/failed-exam-retake-plan", label: "Failed your exam?" },
  { href: "/exams/nclex-rn", label: "NCLEX-RN" },
  { href: "/exams/ati-teas", label: "ATI TEAS" },
  { href: "/exams/hesi-a2", label: "HESI A2" },
  { href: "/exams/mcat", label: "MCAT" },
  { href: "/exams/gre", label: "GRE" },
  { href: "/exams/ielts-academic", label: "IELTS" },
  { href: "/exams/pmp", label: "PMP" },
  { href: "/exams/comptia-security-plus", label: "Security+" },
];

const NAV = [
  { href: "/exams#exams", label: "Explore Exams" },
  { href: "/exams#guaranteed-pass", label: "Guaranteed Pass" },
  { href: "/exams#how", label: "How It Works" },
  { href: "/exams#tutoring", label: "Find a Tutor" },
  { href: "/exams#practice", label: "Free Practice" },
];

// DocMarket, the parent site: its remote-work hub.
const DOCMARKET = { href: "/remote-work", label: "Explore Remote Work with Confidence" };

export function YvoHeader() {
  return (
    <header className="topbar">
      <div className="wrap nav">
        <Link className="brand" href="/exams">
          <Image className="brandmark brandmark-logo" src="/brand/yd-logo.png" alt="" width={38} height={38} />
          <span>{YVO_BRAND.short}<small>{YVO_BRAND.sub}</small></span>
        </Link>
        <nav className="links" aria-label="Main">
          {NAV.map((l) => (
            <a key={l.href} href={l.href} className={l.label === "Guaranteed Pass" ? "nav-gp" : undefined}>{l.label}</a>
          ))}
        </nav>
        <Link className="dm-link" href={DOCMARKET.href}>
          <small>Remote Works</small>
          <span>{DOCMARKET.label} <span aria-hidden="true">→</span></span>
        </Link>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchors on purpose: YvoShell turns /exams#... into smooth in-page scrolls or client navigations */}
        <a className="btn" href="/exams#exams">Explore Exams <span aria-hidden="true">↗</span></a>
        <MobileMenu links={[...NAV, { href: DOCMARKET.href, label: `Remote Works: ${DOCMARKET.label}` }]} />
      </div>
    </header>
  );
}

export function YvoFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <b style={{ color: "var(--text)" }}>{YVO_BRAND.name}</b>
          <p>Your destination for global examination preparation and tutoring.</p>
          <nav className="footer-links" aria-label="Popular exam guides">
            {FOOTER_GUIDES.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
        </div>
        <div>
          Part of the <Link href="/" style={{ color: "var(--text)" }}>DocMarket</Link> platform
          <br />
          <span style={{ color: "var(--subtle)" }}>Preview · Sample exam catalogue</span>
        </div>
        <div>
          We support legitimate preparation and learning. Your success is our goal.
          <br />
          <span style={{ color: "var(--subtle)" }}>Exam names are trademarks of their respective owners and are used only to identify the exams we help students prepare for. No affiliation or endorsement is implied.</span>
        </div>
      </div>
    </footer>
  );
}
