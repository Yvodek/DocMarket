"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Category } from "@/lib/yvoexams/catalogue";
import { PROGRAMME } from "@/lib/yvoexams/config";

/*
  Exactly six markers, moving clockwise. Markers are only ever translated (never
  rotated), so labels stay upright. At the swap point (top of the orbit) a marker
  fades and takes the next discipline from the queue, so every discipline cycles
  through while six stay on screen. Hover / keyboard focus / selection pause the
  orbit; it eases back to speed when released. Reduced motion: static layout.
*/
const TAU = Math.PI * 2, SLOTS = 6, STEP = TAU / SLOTS, SWAP = Math.PI * 1.5, FADE = 0.38, SPEED = TAU / 54;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function HeroOrbit({ categories, thumbs = {}, decor }: { categories: Category[]; thumbs?: Record<string, string>; decor?: ReactNode }) {
  const [slots, setSlots] = useState<number[]>(() => Array.from({ length: SLOTS }, (_, i) => i));
  const [selected, setSelected] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const visualRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const st = useRef({
    phase: 0, v: 0, hover: false, focus: false, selected: null as number | null, reduce: false,
    rx: 180, ry: 150, last: 0, raf: 0,
    slots: Array.from({ length: SLOTS }, (_, i) => i),
    queue: Array.from({ length: Math.max(0, categories.length - SLOTS) }, (_, i) => i + SLOTS),
    prevA: Array<number | null>(SLOTS).fill(null),
  });

  const layout = useCallback(() => {
    const s = st.current, vis = visualRef.current;
    if (!vis) return;
    const W = vis.clientWidth, H = vis.clientHeight;
    let swapped = false;
    for (let i = 0; i < SLOTS; i++) {
      const el = markerRefs.current[i];
      if (!el) continue;
      const a = (((s.phase + i * STEP) % TAU) + TAU) % TAU;
      const prev = s.prevA[i];
      if (!s.reduce && prev !== null && prev < SWAP && a >= SWAP && a - prev < 1) {
        s.queue.push(s.slots[i]);
        s.slots[i] = s.queue.shift()!;
        swapped = true;
      }
      s.prevA[i] = a;
      let dist = Math.abs(a - SWAP);
      dist = Math.min(dist, TAU - dist);
      const f = s.reduce ? 1 : smooth(Math.min(1, dist / FADE));
      let op = 0.1 + 0.9 * f;
      const sc = 0.8 + 0.2 * f;
      if (s.selected !== null && s.selected !== s.slots[i]) op *= 0.45;
      const x = s.rx * Math.cos(a), y = s.ry * Math.sin(a);
      el.style.transform = `translate(${W / 2 + x}px,${H / 2 + y}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
      el.style.opacity = op.toFixed(3);
      el.style.zIndex = y > 0 ? "3" : "2";
    }
    if (swapped) setSlots([...s.slots]);
  }, []);

  const measure = useCallback(() => {
    const vis = visualRef.current, track = trackRef.current;
    if (!vis || !track) return;
    const s = st.current;
    // Size the orbit for the widest of ALL disciplines (rendered once, hidden), so
    // it never changes size as new disciplines rotate in.
    let mw = 0, mh = 0;
    measureRef.current?.querySelectorAll<HTMLElement>(".orbit-marker").forEach((m) => { mw = Math.max(mw, m.offsetWidth); mh = Math.max(mh, m.offsetHeight); });
    // At 900px and below the price stamp sits under the orbit, so the orbit can use the full height.
    const stampBelow = window.innerWidth <= 900;
    s.rx = Math.max(90, (vis.clientWidth - mw) / 2 - 4);
    // Otherwise use the tallest radius that still clears the stamp in the bottom corner,
    // which keeps diagonal markers as far from the central button as possible.
    const half = (vis.clientHeight - mh) / 2;
    const stampH = vis.parentElement?.querySelector<HTMLElement>(":scope > .pass-stamp")?.offsetHeight || 64;
    s.ry = Math.max(90, stampBelow ? half - 6 : Math.min(half - 6, vis.clientHeight / 2 - stampH - mh / 2 - 8));
    track.style.width = `${s.rx * 2}px`;
    track.style.height = `${s.ry * 2}px`;
    layout();
  }, [layout]);

  useEffect(() => {
    const s = st.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tick = (t: number) => {
      const dt = s.last ? Math.min(0.05, (t - s.last) / 1000) : 0;
      s.last = t;
      const paused = s.hover || s.focus || s.selected !== null;
      const target = paused ? 0 : SPEED;
      s.v += (target - s.v) * Math.min(1, dt * (paused ? 12 : 2.2)); // quick, soft stop; gentle resume
      if (paused && s.v < 1e-4) s.v = 0;
      s.phase = (s.phase + s.v * dt) % TAU;
      layout();
      s.raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(s.raf);
      s.reduce = mq.matches;
      setReduced(mq.matches);
      s.last = 0;
      measure();
      if (!s.reduce) s.raf = requestAnimationFrame(tick);
    };
    start();
    const ro = new ResizeObserver(measure);
    if (visualRef.current) ro.observe(visualRef.current);
    mq.addEventListener("change", start);
    return () => { cancelAnimationFrame(s.raf); ro.disconnect(); mq.removeEventListener("change", start); };
  }, [layout, measure]);

  useEffect(() => { st.current.selected = selected; layout(); }, [selected, layout]);

  const deselect = useCallback((returnFocus: boolean) => {
    const d = st.current.selected;
    setSelected(null);
    if (returnFocus && d !== null) {
      const i = st.current.slots.indexOf(d);
      markerRefs.current[i]?.focus({ preventScroll: true });
      st.current.focus = false;
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || st.current.selected === null) return;
      if (document.querySelector(".yvo .modal-backdrop.show")) return;
      deselect(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [deselect]);

  const sel = selected !== null ? categories[selected] : null;

  return (
    <div className="hero-visual-col">
      {decor}
      <div className="hero-visual" ref={visualRef} aria-label="Exam disciplines orbiting the Guaranteed Pass Programme">
        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />
        <div className="orbit-track" ref={trackRef} />
        <div className="orbit-measure" ref={measureRef} aria-hidden="true">
          {categories.map((c) => (
            <span key={c.name} className="orbit-marker">
              <span className={thumbs[c.name] ? "float-icon has-photo" : "float-icon"}>{thumbs[c.name] ? null : c.icon}</span>
              <span><b>{c.short}</b><small>{c.exams.split(" · ").slice(0, 3).join(" · ")}</small></span>
            </span>
          ))}
        </div>
        <button type="button" className="visual-core" id="heroGuaranteedBtn" data-goto-programme aria-label="Guaranteed Pass Programme: see the price and how it works">
          <span className="core-symbol" aria-hidden="true">Y</span>
          <b>GUARANTEED<br />PASS</b>
          <span className="core-cta" aria-hidden="true">LEARN MORE ↗</span>
        </button>
        <div className="orbit-markers" role="group" aria-label="Exam disciplines. Select one to see its exams.">
          {slots.map((d, i) => {
            const c = categories[d];
            const isSel = selected === d;
            return (
              <button
                key={i}
                ref={(el) => { markerRefs.current[i] = el; }}
                type="button"
                className={`orbit-marker${isSel ? " is-selected" : ""}`}
                aria-pressed={isSel}
                aria-label={`${c.name}: ${c.exams}`}
                onClick={() => (selected === d ? deselect(false) : setSelected(d))}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") st.current.hover = true; }}
                onPointerLeave={(e) => { if (e.pointerType === "mouse") st.current.hover = false; }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) st.current.focus = true; }}
                onBlur={() => { st.current.focus = false; }}
              >
                <span className={thumbs[c.name] ? "float-icon has-photo" : "float-icon"} aria-hidden="true">
                  {thumbs[c.name] ? <Image src={thumbs[c.name]} alt="" width={34} height={34} /> : c.icon}
                </span>
                <span><b>{c.short}</b><small>{c.exams.split(" · ").slice(0, 3).join(" · ")}</small></span>
              </button>
            );
          })}
        </div>
        <p className="orbit-hint">{reduced ? "Select a discipline to explore it." : "Hover to pause. Select a discipline to explore it."}</p>
      </div>
      <a className="pass-stamp" href="#guaranteed-pass" data-goto-programme hidden={sel !== null}>
        <span aria-hidden="true">✦</span>
        <div><b>Guaranteed Pass</b><small>Programme available for all exams</small></div>
        <strong>${PROGRAMME.deposit} <small>to begin</small></strong>
      </a>
      <div className="orbit-selection" aria-live="polite" hidden={sel === null}>
        {sel && (
          <>
            <div className="sel-top">
              <div><small>Selected discipline</small><b>{sel.icon} {sel.name}</b></div>
              <button type="button" className="close" aria-label="Clear selection and resume the orbit" onClick={() => deselect(true)}>✕</button>
            </div>
            <p>{sel.exams}</p>
            <div className="sel-actions">
              <button type="button" className="btn" onClick={() => window.dispatchEvent(new CustomEvent("yvo:filter", { detail: sel.name }))}>View {sel.short} exams →</button>
              <button type="button" className="btn secondary" data-enquire data-interest="programme" data-exam={sel.name}>Talk to an Expert</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
