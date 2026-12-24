"use client";

import { useEffect, useRef, useState } from "react";

/** Pause / play control for a marquee (the marquee also pauses on hover and focus). */
export function MarqueeToggle({ target, label }: { target: string; label: string }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => { document.getElementById(target)?.classList.toggle("is-paused", paused); }, [paused, target]);
  return (
    <button className="btn secondary" type="button" aria-pressed={paused} aria-controls={target} onClick={() => setPaused((p) => !p)}>
      {paused ? `▶ Play ${label}` : `❚❚ Pause ${label}`}
    </button>
  );
}

/** Counts up to a verified figure when it scrolls into view (instant with reduced motion). */
export function CountUp({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.textContent = fmt(0);
    let raf = 0;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        el.textContent = fmt(value * p * p * (3 - 2 * p));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, suffix]);
  return <span ref={ref} className="metric-value">{fmt(value)}</span>;
}

/** Header mobile menu. */
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button className="menu" type="button" aria-label="Toggle navigation" aria-expanded={open} aria-controls="mobileLinks" onClick={() => setOpen((o) => !o)}>☰</button>
      <nav className={`mobile-links${open ? " open" : ""}`} id="mobileLinks" aria-label="Mobile">
        {links.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
      </nav>
    </>
  );
}
