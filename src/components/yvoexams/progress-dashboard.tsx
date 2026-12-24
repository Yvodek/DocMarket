"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { QuestionBank } from "@/lib/yvoexams/learning/types";
import { MODES, PROGRESS_KEY, readProgress, studyPlan, topicStats, weakTopics, type Progress } from "@/lib/yvoexams/learning/engine";

type ExamInfo = { slug: string; name: string; bank: QuestionBank };

const pct = (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`);
const mins = (s: number) => (s < 60 ? `${s}s` : `${Math.round(s / 60)} min`);

export function ProgressDashboard({ exams }: { exams: ExamInfo[] }) {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    let p: Progress = { exams: {} };
    try { p = readProgress(localStorage.getItem(PROGRESS_KEY)); } catch { /* blocked storage */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage
    setProgress(p);
  }, []);

  function save(next: Progress) {
    setProgress(next);
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }
  function setPlan(slug: string, patch: { examDate?: string; hoursPerWeek?: number }) {
    if (!progress) return;
    const cur = progress.exams[slug] ?? { attempts: [] };
    save({ exams: { ...progress.exams, [slug]: { ...cur, ...patch } } });
  }
  function reset() {
    if (!confirm("Delete all practice history saved on this device?")) return;
    save({ exams: {} });
  }

  if (!progress) return <div className="content-card"><p>Loading your progress…</p></div>;

  const active = exams.filter((e) => progress.exams[e.slug]?.attempts.length || progress.exams[e.slug]?.examDate);
  const idle = exams.filter((e) => !active.includes(e));

  return (
    <div className="practice">
      <div className="notice-card" role="note">
        <b>Saved on this device only</b>
        <p>Your practice history is stored in this browser. It isn&apos;t sent to us and won&apos;t follow you to another device. Student accounts that sync across devices are on the roadmap.</p>
      </div>

      {!active.length ? (
        <div className="content-card">
          <h2>No practice yet</h2>
          <p>Start with a diagnostic to see your strengths and gaps. Your results and study plan will appear here.</p>
        </div>
      ) : null}

      {active.map(({ slug, name, bank }) => {
        const p = progress.exams[slug]!;
        const attempts = p.attempts;
        const stats = topicStats(bank, attempts);
        const answered = attempts.reduce((n, a) => n + a.total, 0);
        const correct = attempts.reduce((n, a) => n + a.correct, 0);
        const seconds = attempts.reduce((n, a) => n + a.seconds, 0);
        const weak = weakTopics(stats).map((t) => stats.find((s) => s.topic === t)!.name);
        const plan = p.examDate ? studyPlan(stats, new Date(), new Date(`${p.examDate}T12:00:00`), p.hoursPerWeek ?? 8) : [];
        const lastTimed = [...attempts].reverse().find((a) => a.mode === "timed");
        return (
          <section className="content-card dash-exam" key={slug} aria-labelledby={`dash-${slug}`}>
            <div className="dash-head">
              <h2 id={`dash-${slug}`}>{name}</h2>
              <Link className="btn" href={`/exams/${slug}/practice`}>Continue practising →</Link>
            </div>
            <dl className="facts stat-row">
              <div><dt>Questions answered</dt><dd>{answered}</dd></div>
              <div><dt>Overall accuracy</dt><dd>{answered ? pct(correct / answered) : "—"}</dd></div>
              <div><dt>Time practising</dt><dd>{mins(seconds)}</dd></div>
              <div><dt>Last timed set</dt><dd>{lastTimed ? `${Math.round((lastTimed.correct / lastTimed.total) * 100)}%` : "—"}</dd></div>
            </dl>

            {answered ? (
              <>
                <h3>Performance by topic</h3>
                <table className="blueprint">
                  <thead><tr><th scope="col">Topic</th><th scope="col">Answered</th><th scope="col">Accuracy</th></tr></thead>
                  <tbody>{stats.map((s) => <tr key={s.topic}><td>{s.name}</td><td>{s.answered}</td><td>{s.accuracy === null ? "Not practised" : <span className="bar" style={{ ["--w" as string]: pct(s.accuracy) }}>{pct(s.accuracy)}</span>}</td></tr>)}</tbody>
                </table>
                <p><b>Focus next:</b> {weak.join(", ")}</p>
              </>
            ) : null}

            <h3>Study plan</h3>
            <div className="booking-fields">
              <label>Exam date<input type="date" value={p.examDate ?? ""} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setPlan(slug, { examDate: e.target.value || undefined })} /></label>
              <label>Study hours per week<input type="number" min={1} max={60} value={p.hoursPerWeek ?? 8} onChange={(e) => setPlan(slug, { hoursPerWeek: Math.min(60, Math.max(1, Number(e.target.value) || 1)) })} /></label>
            </div>
            {plan.length ? (
              <ol className="timeline plan">
                {plan.map((w) => <li key={w.week}><b>Week {w.week} · from {w.start}</b><span>{w.tasks.join(" · ")}</span></li>)}
              </ol>
            ) : <p className="form-hint">Enter your exam date to get a week-by-week plan weighted towards the topics that carry the most marks and the ones you find hardest.</p>}

            {attempts.length ? (
              <details className="gp-terms"><summary>Practice history ({attempts.length})</summary>
                <div className="terms-body">
                  <table className="blueprint"><thead><tr><th scope="col">Date</th><th scope="col">Mode</th><th scope="col">Score</th><th scope="col">Time</th></tr></thead>
                    <tbody>{[...attempts].reverse().map((a) => <tr key={a.at}><td>{a.at.slice(0, 10)}</td><td>{MODES.find((m) => m.id === a.mode)?.name ?? a.mode}</td><td>{a.correct} / {a.total}</td><td>{mins(a.seconds)}</td></tr>)}</tbody>
                  </table>
                </div>
              </details>
            ) : null}
          </section>
        );
      })}

      {idle.length ? (
        <div className="content-card">
          <h2>{active.length ? "Practise another exam" : "Exams with free practice"}</h2>
          <div className="related-grid">
            {idle.map((e) => (
              <Link key={e.slug} className="exam" href={`/exams/${e.slug}/practice`}>
                <h3>{e.name}</h3><p>{e.bank.questions.length} questions · {e.bank.topics.length} topics</p>
                <div className="exam-foot"><span>Start with a diagnostic</span><b>Practise ↗</b></div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {active.length ? <button className="btn secondary" type="button" onClick={reset}>Delete my practice history</button> : null}
    </div>
  );
}
