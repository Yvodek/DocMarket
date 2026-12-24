import Link from "next/link";
import { YVO_BRAND } from "@/lib/yvoexams/config";
import { MobileMenu } from "./small-islands";

// Absolute /exams#... links work from every YvoExams page; the shell turns them
// into smooth in-page scrolls on /exams and client navigations elsewhere.
const NAV = [
  { href: "/exams#exams", label: "Explore Exams" },
  { href: "/exams#guaranteed-pass", label: "Guaranteed Pass" },
  { href: "/exams#how", label: "How It Works" },
  { href: "/exams#tutoring", label: "Find a Tutor" },
  { href: "/exams#practice", label: "Free Practice" },
];

export function YvoHeader() {
  return (
    <header className="topbar">
      <div className="wrap nav">
        <Link className="brand" href="/exams">
          <span className="brandmark">P</span>
          <span>{YVO_BRAND.short}<small>{YVO_BRAND.sub}</small></span>
        </Link>
        <nav className="links" aria-label="Main">
          {NAV.map((l) => (
            <a key={l.href} href={l.href} className={l.label === "Guaranteed Pass" ? "nav-gp" : undefined}>{l.label}</a>
          ))}
        </nav>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchors on purpose: YvoShell turns /exams#... into smooth in-page scrolls or client navigations */}
        <a className="btn" href="/exams#exams">Explore Exams <span aria-hidden="true">↗</span></a>
        <MobileMenu links={NAV} />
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
        </div>
        <div>
          Part of the <Link href="/" style={{ color: "var(--text)" }}>DocMarket</Link> platform
          <br />
          <span style={{ color: "var(--subtle)" }}>Preview · Sample exam catalogue</span>
        </div>
        <div>
          We support legitimate preparation and learning. We do not provide leaked exam content, impersonation or ways to bypass exam supervision.
          <br />
          <span style={{ color: "var(--subtle)" }}>Exam names are trademarks of their respective owners and are used only to identify the exams we help students prepare for. No affiliation or endorsement is implied.</span>
        </div>
      </div>
    </footer>
  );
}
