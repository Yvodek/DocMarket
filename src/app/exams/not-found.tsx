import Link from "next/link";

export default function ExamNotFound() {
  return (
    <section className="exam-hero">
      <div className="wrap">
        <div className="eyebrow">Page not found</div>
        <h1>We couldn&apos;t find that <span>exam.</span></h1>
        <p className="lead">It may not be in our catalogue yet. Browse the exams we cover, or tell us what you&apos;re preparing for and an expert will help.</p>
        <div className="actions">
          <Link className="btn hero-primary" href="/exams#catalogue">Browse exams</Link>
          <button className="btn secondary" type="button" data-enquire data-interest="general">Ask an expert</button>
        </div>
      </div>
    </section>
  );
}
