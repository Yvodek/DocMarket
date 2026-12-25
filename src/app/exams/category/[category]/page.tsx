import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, examPath, exams, serviceItems } from "@/lib/yvoexams/catalogue";
import { getGuide } from "@/lib/yvoexams/guides";
import { getBank, practicePath } from "@/lib/yvoexams/learning";
import { PROGRAMME, YVO_BRAND, clip } from "@/lib/yvoexams/config";
import { categoryPath, categorySlug } from "@/lib/yvoexams/seo";
import { CATEGORY_ART_VIEWBOX, categoryArt } from "@/lib/yvoexams/category-art";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/config/site";

// One landing page per exam category, built from the catalogue and each exam's
// guide. It answers "which exams do you cover in my field?" and links every exam's
// guide and free practice.

// No dynamicParams = false: with it, Next 16 answers segment prefetches for these
// prebuilt pages with 404. Unknown categories still 404 through notFound() below.

export function generateStaticParams() {
  return categories.map((c) => ({ category: categorySlug(c.name) }));
}

const shareImage = (name: string) => `/yvoexams/og/${categorySlug(name)}.png`;

const findCategory = (slug: string) => categories.find((c) => categorySlug(c.name) === slug);

export async function generateMetadata({ params }: PageProps<"/exams/category/[category]">): Promise<Metadata> {
  const cat = findCategory((await params).category);
  if (!cat) return {};
  const list = exams.filter((e) => e.field === cat.name);
  const title = `${cat.name} Exam Prep: Guides & Free Practice Questions | ${YVO_BRAND.name}`;
  const description = clip(`Preparing for a ${cat.short.toLowerCase()} exam? Guides and free practice questions for ${list.length} exams, including ${list.slice(0, 4).map((e) => e.name).join(", ")}. Help with proctored exams, study plans and tutors.`);
  return {
    title: { absolute: title },
    description,
    keywords: [`${cat.short.toLowerCase()} exam help`, `${cat.short.toLowerCase()} exam preparation`, `${cat.short.toLowerCase()} practice questions`, ...list.slice(0, 6).map((e) => `${e.name} exam help`)],
    alternates: { canonical: categoryPath(cat.name) },
    openGraph: { type: "website", title, description, url: categoryPath(cat.name), images: [{ url: shareImage(cat.name), width: 1200, height: 630, alt: `${cat.name} exam preparation` }] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage(cat.name)] },
  };
}

export default async function CategoryPage({ params }: PageProps<"/exams/category/[category]">) {
  const cat = findCategory((await params).category);
  if (!cat) notFound();
  const list = exams.filter((e) => e.field === cat.name);
  const withPractice = list.filter((e) => getBank(e.slug));
  const art = categoryArt(cat.name);
  const faqs = [
    { q: `Which ${cat.short.toLowerCase()} exams can you help me prepare for?`, a: `We have guides for ${list.length} ${cat.short.toLowerCase()} exams: ${list.map((e) => e.name).join(", ")}. If your exam isn't listed, ask an expert and we'll tell you how we can help.` },
    { q: `Do you have free ${cat.short.toLowerCase()} practice questions?`, a: `Yes. ${withPractice.length} of these exams have free practice questions with an explanation for every answer option, in tutor, timed, custom and diagnostic modes.` },
    { q: "Can I get a tutor or a study plan?", a: "Yes. You can book a tutor, get a personal study plan based on your exam date, or join the Guaranteed Pass Programme for structured, expert-led preparation." },
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Exams", path: "/exams" }, { name: cat.name, path: categoryPath(cat.name) }])} />
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${cat.name} exam guides`,
        itemListElement: list.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: `${e.name} exam guide`, url: absoluteUrl(examPath(e)) })),
      }} />

      <section className="exam-hero compact">
        <div className={art ? "wrap cat-hero" : "wrap"}>
          <div>
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol><li><Link href="/exams">Exams</Link></li><li aria-current="page">{cat.name}</li></ol>
          </nav>
          <h1>{cat.name} <span>exam preparation</span></h1>
          <p className="lead">{cat.desc}. Guides, free practice questions and expert support for {list.length} exams.</p>
          </div>
          {art ? (
            // Static, first-party markup from category-art.ts (no user input).
            <svg className="cat-art" viewBox={CATEGORY_ART_VIEWBOX} role="img" aria-label={`${cat.name} illustration`} dangerouslySetInnerHTML={{ __html: art }} />
          ) : null}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head"><div><div className="eyebrow">{list.length} exams</div><h2>Choose your exam</h2></div><p>Each guide covers the format, passing score, eligibility and a study plan. Practice pages have original questions with explanations.</p></div>
          <div className="exam-grid">
            {list.map((e) => {
              const g = getGuide(e);
              const bank = getBank(e.slug);
              return (
                <div key={e.slug} className="exam cat-exam">
                  <div className="exam-top"><span className="tag">{e.tag}</span>{bank ? <span className="field">{bank.questions.length} free questions</span> : null}</div>
                  <h3><Link href={examPath(e)}>{e.name}</Link></h3>
                  <p>{e.note}</p>
                  {g ? <p className="cat-fact">{g.facts.slice(0, 2).map((f) => `${f.label}: ${f.value}`).join(" · ")}</p> : null}
                  <div className="exam-foot">
                    <Link href={examPath(e)}>Exam guide</Link>
                    {bank ? <Link href={practicePath(e.slug)}><b>Free practice ↗</b></Link> : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap exam-layout">
          <div>
            <div className="section-head" style={{ marginBottom: 16 }}><div><div className="eyebrow">How we help</div><h2 style={{ fontSize: 26 }}>Support for every {cat.short.toLowerCase()} exam</h2></div></div>
            <div className="detail-services">
              {serviceItems.slice(0, 6).map(([t, d]) => <div className="service" key={t}><b>{t}</b><p>{d}</p></div>)}
            </div>
            <div className="section-head" style={{ margin: "28px 0 16px" }}><div><div className="eyebrow">FAQs</div><h2 style={{ fontSize: 26 }}>{cat.short} exam questions</h2></div></div>
            <div className="faq-list">
              {faqs.map((f) => (
                <details className="gp-terms" key={f.q}><summary>{f.q}</summary><div className="terms-body"><p style={{ margin: 0 }}>{f.a}</p></div></details>
              ))}
            </div>
            <p style={{ marginTop: 18, color: "var(--muted)", fontSize: 13 }}>
              Taking your exam online? Read <Link href="/exams/online-proctored-exams">how online proctored exams work</Link>. Short on time? See <Link href="/exams/how-to-study-for-an-exam">how to study for an exam</Link>.
            </p>
          </div>
          <aside className="programme-card" aria-labelledby="catProgrammeTitle">
            <div className="programme-top">
              <div><div className="eyebrow">Available for every exam</div><h2 id="catProgrammeTitle" style={{ margin: "8px 0 2px", fontSize: 18 }}>Guaranteed Pass Programme</h2></div>
              <div className="programme-price">${PROGRAMME.total}</div>
            </div>
            <p style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 12 }}>Let an expert handle your hassle: structured preparation with a pay-after-you-pass balance.</p>
            <div className="price-rows">
              <div className="price-row"><div><span>Deposit to begin</span><small>Paid after your expert briefing</small></div><b>${PROGRAMME.deposit}</b></div>
              <div className="price-row"><div><span>Balance after you pass</span><small>With acceptable official evidence</small></div><b>${PROGRAMME.balance}</b></div>
            </div>
            <button className="btn" type="button" data-enquire data-interest="programme" data-exam={cat.name}>Talk to an Expert →</button>
            <p className="gp-fine" style={{ margin: "12px 0 0" }}>The programme provides preparation and expert support. It does not control the result of an external exam.{" "}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- YvoShell turns /exams#... into a client navigation */}
              <a href="/exams#gp-terms" style={{ color: "#f0d58b" }}>Programme terms</a></p>
          </aside>
        </div>
      </section>
    </>
  );
}
