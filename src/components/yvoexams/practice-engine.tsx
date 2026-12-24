"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isCorrect, type Question, type QuestionBank, type Response } from "@/lib/yvoexams/learning/types";
import {
  MODES, PROGRESS_KEY, addAttempt, buildSession, grade, readProgress, topicStats, weakTopics,
  type Answer, type Attempt, type Mode,
} from "@/lib/yvoexams/learning/engine";

type Phase = "setup" | "run" | "done";
const DIFF = { 1: "Foundation", 2: "Standard", 3: "Challenging" } as const;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, "0")}`;

function loadProgress() {
  try { return readProgress(localStorage.getItem(PROGRESS_KEY)); } catch { return { exams: {} }; }
}

function correctText(q: Question) {
  if (q.kind === "numeric") return `${q.answer}${q.unit ? ` ${q.unit}` : ""}`;
  const ids = q.kind === "single" ? [q.answer] : q.answer;
  return q.choices.filter((c) => ids.includes(c.id)).map((c) => c.text).join("; ");
}

/** Full explanation for one question: shown in tutor mode and on the review screen. */
export function Feedback({ q, response }: { q: Question; response: Response }) {
  const ok = isCorrect(q, response);
  const chosen = q.kind === "numeric" ? [] : Array.isArray(response) ? response : response ? [String(response)] : [];
  return (
    <div className={`feedback ${ok ? "is-correct" : "is-wrong"}`}>
      <p className="feedback-verdict"><b>{ok ? "✓ Correct" : response === null ? "Not answered" : "✕ Not quite"}</b>{!ok && <> · Correct answer: <b>{correctText(q)}</b></>}</p>
      {q.kind === "numeric" && response !== null && !ok ? <p>You entered {String(response)}{q.unit ? ` ${q.unit}` : ""}. Answers within ±{q.tolerance} are accepted.</p> : null}
      <p>{q.explanation}</p>
      {q.steps?.length ? (<><h4>Reasoning</h4><ol className="steps">{q.steps.map((s) => <li key={s}>{s}</li>)}</ol></>) : null}
      {q.kind !== "numeric" ? (
        <><h4>Every option explained</h4>
          <ul className="why-list">
            {q.choices.map((c) => {
              const right = q.kind === "single" ? c.id === q.answer : q.answer.includes(c.id);
              return <li key={c.id} className={right ? "right" : ""}><b>{right ? "✓" : "✕"} {c.text}</b>{chosen.includes(c.id) ? <em> (your choice)</em> : null}<span>{c.why}</span></li>;
            })}
          </ul></>
      ) : null}
      <dl className="learn-meta">
        <div><dt>Concept</dt><dd>{q.concept}</dd></div>
        <div><dt>Learning objective</dt><dd>{q.objective}</dd></div>
        {q.misconception ? <div><dt>Common mistake</dt><dd>{q.misconception}</dd></div> : null}
      </dl>
    </div>
  );
}

export function PracticeEngine({ bank, examName }: { bank: QuestionBank; examName: string }) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<Mode>("tutor");
  const [topics, setTopics] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | null>(null);
  const [count, setCount] = useState(10);
  const [weak, setWeak] = useState<string[]>([]);
  const [hasHistory, setHasHistory] = useState(false);

  const [qs, setQs] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState<{ answers: Answer[]; seconds: number } | null>(null);
  const spent = useRef<Record<string, number>>({});
  const enteredAt = useRef(0);
  const startedAt = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const topicName = useMemo(() => Object.fromEntries(bank.topics.map((t) => [t.id, t.name])), [bank]);

  // Read device history after mount (localStorage is not available during SSR).
  useEffect(() => {
    const p = loadProgress().exams[bank.examSlug];
    if (!p?.attempts.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage
    setHasHistory(true);
    setWeak(weakTopics(topicStats(bank, p.attempts)));
  }, [bank]);

  const q = qs[i];
  const timed = mode === "timed";

  const stamp = useCallback(() => {
    const cur = qs[i];
    if (cur) spent.current[cur.id] = (spent.current[cur.id] ?? 0) + (Date.now() - enteredAt.current) / 1000;
    enteredAt.current = Date.now();
  }, [qs, i]);

  const finish = useCallback(() => {
    stamp();
    const answers = grade(qs, responses, spent.current);
    const seconds = Math.round((Date.now() - startedAt.current) / 1000);
    const attempt: Attempt = { at: new Date().toISOString(), mode, total: qs.length, correct: answers.filter((a) => a.correct).length, seconds, answers };
    try {
      const next = addAttempt(loadProgress(), bank.examSlug, attempt);
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      setWeak(weakTopics(topicStats(bank, next.exams[bank.examSlug].attempts)));
      setHasHistory(true);
    } catch { /* storage full or blocked: results still shown */ }
    setResult({ answers, seconds });
    setPhase("done");
  }, [qs, responses, mode, bank, stamp]);

  // Countdown for timed mode.
  useEffect(() => {
    if (phase !== "run" || !timed) return;
    const t = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [phase, timed]);
  useEffect(() => { if (phase === "run" && timed && remaining <= 0) finish(); }, [remaining, phase, timed, finish]);

  useEffect(() => { if (phase !== "setup") headingRef.current?.focus(); }, [phase, i]);

  function start(m = mode) {
    const session = buildSession(bank, { mode: m, topics, difficulty, count: m === "custom" ? count : m === "diagnostic" ? Math.min(bank.questions.length, Math.max(bank.topics.length, 10)) : m === "weak" ? 8 : 10, weakTopics: weak });
    setMode(m);
    setQs(session); setI(0); setResponses({}); setChecked({}); setFlags({}); setResult(null);
    spent.current = {};
    enteredAt.current = startedAt.current = Date.now();
    setRemaining(session.length * bank.secondsPerQuestion);
    setPhase("run");
  }

  function go(n: number) { stamp(); setI(n); }

  const resp = q ? responses[q.id] ?? null : null;
  const answered = resp !== null && !(Array.isArray(resp) && resp.length === 0) && !(typeof resp === "number" && !Number.isFinite(resp));
  const isChecked = q ? checked[q.id] : false;
  const setResp = (r: Response) => q && !isChecked && setResponses((s) => ({ ...s, [q.id]: r }));

  if (phase === "setup") {
    const customPool = bank.questions.filter((x) => (!topics.length || topics.includes(x.topic)) && (!difficulty || x.difficulty === difficulty)).length;
    return (
      <div className="practice">
        <div className="content-card">
          <div className="eyebrow">Free practice · {bank.questions.length} original questions</div>
          <h2 ref={headingRef} tabIndex={-1}>Choose how you want to practise</h2>
          <p>{bank.approach}</p>
          <fieldset className="mode-grid">
            <legend className="sr-only">Practice mode</legend>
            {MODES.filter((m) => m.id !== "weak" || hasHistory).map((m) => (
              <label key={m.id} className={`mode ${mode === m.id ? "selected" : ""}`}>
                <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} />
                <b>{m.name}</b><span>{m.id === "weak" && weak.length ? `Focus: ${weak.map((w) => topicName[w]).join(", ")}` : m.desc}</span>
              </label>
            ))}
          </fieldset>
          {mode === "custom" ? (
            <div className="custom-opts">
              <fieldset>
                <legend>Topics <small>(none selected = all)</small></legend>
                <div className="topic-checks">
                  {bank.topics.map((t) => (
                    <label key={t.id}><input type="checkbox" checked={topics.includes(t.id)} onChange={(e) => setTopics((s) => e.target.checked ? [...s, t.id] : s.filter((x) => x !== t.id))} /> {t.name}</label>
                  ))}
                </div>
              </fieldset>
              <div className="booking-fields">
                <label>Difficulty
                  <select value={difficulty ?? ""} onChange={(e) => setDifficulty(e.target.value ? (Number(e.target.value) as 1 | 2 | 3) : null)}>
                    <option value="">Any</option><option value="1">Foundation</option><option value="2">Standard</option><option value="3">Challenging</option>
                  </select>
                </label>
                <label>Number of questions
                  <input type="number" min={1} max={Math.max(1, customPool)} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} />
                </label>
              </div>
              <p className="form-hint">{customPool} question{customPool === 1 ? "" : "s"} match these settings.</p>
            </div>
          ) : null}
          {mode === "timed" ? <p className="form-hint">Pace: {fmt(bank.secondsPerQuestion)} per question, based on the real exam.</p> : null}
          <div className="modal-actions">
            <button className="btn" type="button" onClick={() => start()} disabled={mode === "custom" && customPool === 0}>Start {MODES.find((m) => m.id === mode)?.name.toLowerCase()} →</button>
            <Link className="btn secondary" href="/exams/dashboard">My progress</Link>
          </div>
        </div>
        <div className="notice-card" role="note">
          <b>About these questions</b>
          <p>These are original practice questions written by YvoExams to the official {examName} outline. They are not real exam questions. They have been reviewed by subject experts, and we correct any errors reported to us.</p>
        </div>
      </div>
    );
  }

  if (phase === "done" && result) {
    const correct = result.answers.filter((a) => a.correct).length;
    const pct = Math.round((correct / result.answers.length) * 100);
    const byTopic = bank.topics.map((t) => {
      const a = result.answers.filter((x) => x.topic === t.id);
      return { ...t, n: a.length, c: a.filter((x) => x.correct).length };
    }).filter((t) => t.n);
    return (
      <div className="practice">
        <div className="content-card results">
          <div className="eyebrow">{MODES.find((m) => m.id === mode)?.name} · results</div>
          <h2 ref={headingRef} tabIndex={-1}>You scored {pct}%</h2>
          <p>{correct} of {result.answers.length} correct in {fmt(result.seconds)}. This is practice feedback, not a prediction of your exam result.</p>
          <table className="blueprint">
            <thead><tr><th scope="col">Topic</th><th scope="col">Correct</th><th scope="col">Accuracy</th></tr></thead>
            <tbody>{byTopic.map((t) => <tr key={t.id}><td>{t.name}</td><td>{t.c} / {t.n}</td><td><span className="bar" style={{ ["--w" as string]: `${Math.round((t.c / t.n) * 100)}%` }}>{Math.round((t.c / t.n) * 100)}%</span></td></tr>)}</tbody>
          </table>
          <div className="modal-actions">
            {weak.length ? <button className="btn" type="button" onClick={() => start("weak")}>Practise weak areas →</button> : null}
            <button className="btn secondary" type="button" onClick={() => setPhase("setup")}>New session</button>
            <Link className="btn secondary" href="/exams/dashboard">My progress</Link>
          </div>
        </div>
        <div className="content-card">
          <h2>Review every question</h2>
          <div className="faq-list">
            {qs.map((x, n) => (
              <details className="gp-terms review-item" key={x.id}>
                <summary>{result.answers[n].correct ? "✓" : "✕"} Q{n + 1}. {x.stem.length > 110 ? `${x.stem.slice(0, 110)}…` : x.stem}</summary>
                <div className="terms-body"><p className="q-stem">{x.stem}</p><Feedback q={x} response={responses[x.id] ?? null} /></div>
              </details>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!q) return null;
  const last = i === qs.length - 1;
  return (
    <div className="practice">
      <div className="content-card run">
        <div className="run-head">
          <span className="pill">{topicName[q.topic]}</span>
          <span className="run-meta">Question {i + 1} of {qs.length} · {DIFF[q.difficulty]}</span>
          {timed ? <span className={`timer ${remaining < 60 ? "low" : ""}`} role="timer" aria-label={`Time remaining ${fmt(remaining)}`}>⏱ {fmt(remaining)}</span> : null}
        </div>
        <div className="run-progress" aria-hidden="true"><span style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
        <h2 ref={headingRef} tabIndex={-1} className="q-stem">{q.stem}</h2>
        {q.exhibit ? (
          <table className="blueprint exhibit"><caption>{q.exhibit.caption}</caption><tbody>{q.exhibit.rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
        ) : null}

        {q.kind === "numeric" ? (
          <label className="numeric">Your answer{q.unit ? ` (${q.unit})` : ""}
            <input inputMode="decimal" type="number" step="any" disabled={isChecked} value={typeof resp === "number" ? resp : ""}
              onChange={(e) => setResp(e.target.value === "" ? null : Number(e.target.value))} />
          </label>
        ) : (
          <fieldset className="choices">
            <legend className="sr-only">{q.kind === "multi" ? "Select all that apply" : "Choose one answer"}</legend>
            {q.kind === "multi" ? <p className="form-hint">Select all that apply.</p> : null}
            {q.choices.map((c) => {
              const sel = q.kind === "multi" ? Array.isArray(resp) && resp.includes(c.id) : resp === c.id;
              const right = isChecked && (q.kind === "single" ? c.id === q.answer : q.answer.includes(c.id));
              return (
                <label key={c.id} className={`choice ${sel ? "selected" : ""} ${right ? "right" : ""} ${isChecked && sel && !right ? "wrong" : ""}`}>
                  <input type={q.kind === "multi" ? "checkbox" : "radio"} name={q.id} checked={sel} disabled={isChecked}
                    onChange={(e) => setResp(q.kind === "multi"
                      ? e.target.checked ? [...(Array.isArray(resp) ? resp : []), c.id] : (Array.isArray(resp) ? resp : []).filter((x) => x !== c.id)
                      : c.id)} />
                  <span>{c.text}</span>
                </label>
              );
            })}
          </fieldset>
        )}

        <div aria-live="polite">{mode === "tutor" && isChecked ? <Feedback q={q} response={resp} /> : null}</div>

        <div className="modal-actions run-actions">
          {mode !== "tutor" && i > 0 ? <button className="btn secondary" type="button" onClick={() => go(i - 1)}>← Previous</button> : null}
          {mode === "tutor" && !isChecked ? (
            <button className="btn" type="button" disabled={!answered} onClick={() => setChecked((s) => ({ ...s, [q.id]: true }))}>Check answer</button>
          ) : last ? (
            <button className="btn" type="button" onClick={finish}>Finish and see results</button>
          ) : (
            <button className="btn" type="button" onClick={() => go(i + 1)}>{answered || mode === "tutor" ? "Next →" : "Skip →"}</button>
          )}
          <button className={`btn secondary flag ${flags[q.id] ? "on" : ""}`} type="button" aria-pressed={!!flags[q.id]} onClick={() => setFlags((s) => ({ ...s, [q.id]: !s[q.id] }))}>⚑ {flags[q.id] ? "Flagged" : "Flag"}</button>
          {!last ? <button className="btn secondary" type="button" onClick={finish}>End session</button> : null}
        </div>
        {mode !== "tutor" && qs.length > 1 ? (
          <nav className="q-nav" aria-label="Questions">
            {qs.map((x, n) => (
              <button key={x.id} type="button" aria-label={`Question ${n + 1}${flags[x.id] ? ", flagged" : ""}${responses[x.id] != null ? ", answered" : ""}`} aria-current={n === i ? "step" : undefined}
                className={`${responses[x.id] != null ? "done" : ""} ${flags[x.id] ? "flagged" : ""}`} onClick={() => go(n)}>{n + 1}</button>
            ))}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

/** A single interactive question for marketing pages ("try it"). */
export function SampleQuestion({ q, href, examName }: { q: Question; href: string; examName: string }) {
  const [resp, setResp] = useState<Response>(null);
  const [done, setDone] = useState(false);
  if (q.kind === "numeric") return null;
  return (
    <div className="content-card sample-q">
      <div className="run-head"><span className="pill">Try a {examName} question</span></div>
      <p className="q-stem">{q.stem}</p>
      <fieldset className="choices">
        <legend className="sr-only">{q.kind === "multi" ? "Select all that apply" : "Choose one answer"}</legend>
        {q.choices.map((c) => {
          const sel = q.kind === "multi" ? Array.isArray(resp) && resp.includes(c.id) : resp === c.id;
          const right = done && (q.kind === "single" ? c.id === q.answer : q.answer.includes(c.id));
          return (
            <label key={c.id} className={`choice ${sel ? "selected" : ""} ${right ? "right" : ""} ${done && sel && !right ? "wrong" : ""}`}>
              <input type={q.kind === "multi" ? "checkbox" : "radio"} name={`sample-${q.id}`} checked={sel} disabled={done}
                onChange={(e) => setResp(q.kind === "multi" ? (e.target.checked ? [...(Array.isArray(resp) ? resp : []), c.id] : (Array.isArray(resp) ? resp : []).filter((x) => x !== c.id)) : c.id)} />
              <span>{c.text}</span>
            </label>
          );
        })}
      </fieldset>
      <div aria-live="polite">{done ? <Feedback q={q} response={resp} /> : null}</div>
      <div className="modal-actions">
        {!done ? <button className="btn" type="button" disabled={resp === null} onClick={() => setDone(true)}>Check answer</button> : <Link className="btn" href={href}>Keep practising →</Link>}
      </div>
    </div>
  );
}
