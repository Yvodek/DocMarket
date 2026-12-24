"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { categories, exams } from "@/lib/yvoexams/catalogue";
import { PROGRAMME, WHATSAPP_NUMBER } from "@/lib/yvoexams/config";
import { submitExamEnquiry } from "@/app/exams/actions";

type Interest = "programme" | "tutoring" | "general";
type Method = "email" | "whatsapp" | "phone";
type Fields = "name" | "email" | "exam" | "phone" | "consent" | "message";
const FIELD_ORDER: Fields[] = ["name", "email", "exam", "phone", "consent", "message"];
const FIELD_ID: Record<Fields, string> = { name: "eqName", email: "eqEmail", exam: "eqExam", phone: "eqPhone", consent: "eqConsent", message: "eqMessage" };
type Sent = { name: string; email: string; exam: string; interest: Interest; method: Method };

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function scrollToEl(el: Element) {
  el.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
}

function focusables(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(
    (el) => !el.closest("[hidden]") && el.offsetParent !== null,
  );
}

function trapTab(e: KeyboardEvent<HTMLDivElement>) {
  if (e.key !== "Tab") return;
  const f = focusables(e.currentTarget);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function openWhatsApp(text: string) {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

const INTEREST_LABEL: Record<Interest, string> = {
  programme: "the Guaranteed Pass Programme",
  tutoring: "tutoring with a specialist",
  general: "your question",
};
const METHOD_LABEL: Record<Method, string> = { email: "email", whatsapp: "WhatsApp", phone: "phone" };

/**
 * Site-wide interactive layer for YvoExams: the Talk to an Expert enquiry, the
 * info dialog and the floating actions. Any element with `data-enquire`
 * (optional `data-exam`, `data-interest`) opens the enquiry; any element with
 * `data-goto-programme` goes to the programme section. In-page anchor links
 * scroll smoothly (Next 16 no longer manages `scroll-behavior` for us).
 */
export function YvoShell() {
  const router = useRouter();
  const [enquiry, setEnquiry] = useState<{ open: boolean; exam: string; interest: Interest; key: number }>({ open: false, exam: "", interest: "programme", key: 0 });
  const [interest, setInterest] = useState<Interest>("programme");
  const [method, setMethod] = useState<Method>("email");
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [sent, setSent] = useState<Sent | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [pending, startSubmit] = useTransition();
  const [info, setInfo] = useState<{ title: string; text: string } | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const infoOkRef = useRef<HTMLButtonElement>(null);
  const anyOpen = enquiry.open || info !== null;

  const openEnquiry = useCallback((exam = "", nextInterest: Interest = "programme") => {
    if (!document.querySelector(".yvo .modal-backdrop.show")) lastFocus.current = document.activeElement as HTMLElement;
    setInfo(null);
    setErrors({});
    setSubmitError("");
    setSent(null);
    setInterest(nextInterest);
    setMethod("email");
    setEnquiry((s) => ({ open: true, exam, interest: nextInterest, key: s.key + 1 }));
  }, []);

  const closeAll = useCallback(() => {
    setEnquiry((s) => ({ ...s, open: false }));
    setInfo(null);
    requestAnimationFrame(() => lastFocus.current?.focus?.({ preventScroll: true }));
  }, []);

  const openInfo = useCallback((title: string, text: string) => {
    if (!document.querySelector(".yvo .modal-backdrop.show")) lastFocus.current = document.activeElement as HTMLElement;
    setInfo({ title, text });
  }, []);

  const goToProgramme = useCallback(() => {
    const section = document.getElementById("guaranteed-pass");
    if (!section) { router.push("/exams#guaranteed-pass"); return; }
    scrollToEl(section);
    setTimeout(() => document.getElementById("gpTitle")?.focus({ preventScroll: true }), reduceMotion() ? 0 : 450);
  }, [router]);

  // Scroll lock + hide floating actions while a dialog is open.
  useEffect(() => {
    const root = document.querySelector(".yvo");
    root?.classList.toggle("modal-open", anyOpen);
    document.documentElement.style.overflow = anyOpen ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [anyOpen]);

  useEffect(() => { if (enquiry.open) document.getElementById("eqName")?.focus(); }, [enquiry.open, enquiry.key]);
  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);
  useEffect(() => { if (info) infoOkRef.current?.focus(); }, [info]);

  // Delegated actions and smooth in-page anchors.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target as Element | null;
      if (!t?.closest) return;
      const enq = t.closest<HTMLElement>("[data-enquire]");
      if (enq) { e.preventDefault(); openEnquiry(enq.dataset.exam ?? "", (enq.dataset.interest as Interest) || "programme"); return; }
      const gp = t.closest<HTMLElement>("[data-goto-programme]");
      if (gp) { e.preventDefault(); setInfo(null); goToProgramme(); return; }
      const a = t.closest<HTMLAnchorElement>("a[href*='#']");
      if (!a || !a.closest(".yvo") || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.hash.length < 2) return;
      if (url.pathname !== location.pathname) {
        if (url.pathname.startsWith("/exams")) { e.preventDefault(); router.push(url.pathname + url.hash); }
        return;
      }
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      if (url.hash === "#guaranteed-pass") { goToProgramme(); }
      else if (el instanceof HTMLDetailsElement) { el.open = true; scrollToEl(el); el.querySelector("summary")?.focus({ preventScroll: true }); }
      else scrollToEl(el);
      history.replaceState(history.state, "", url.hash);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && document.querySelector(".yvo .modal-backdrop.show")) closeAll();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, [openEnquiry, goToProgramme, closeAll, router]);

  function validate(form: HTMLFormElement): Sent | null {
    const fd = new FormData(form);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const next: Partial<Record<Fields, string>> = {};
    if (v("name").length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) next.email = "Please enter a valid email address.";
    if (v("exam").length < 2) next.exam = "Tell us which exam or discipline you are preparing for.";
    if (method !== "email") {
      const p = v("phone");
      if (!/^\+?[\d\s().-]{7,20}$/.test(p) || p.replace(/\D/g, "").length < 7) next.phone = "Enter a number with country code, e.g. +1 555 000 0000.";
    }
    if (!fd.get("consent")) next.consent = "Please confirm we may contact you.";
    setErrors(next);
    const firstBad = FIELD_ORDER.find((k) => next[k]);
    if (firstBad) {
      document.getElementById(FIELD_ID[firstBad])?.focus();
      return null;
    }
    return { name: v("name"), email: v("email"), exam: v("exam"), interest, method };
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setSubmitError("");
    const data = validate(e.currentTarget);
    if (!data) return;
    const fd = new FormData(e.currentTarget);
    fd.set("sourcePath", location.pathname);
    startSubmit(async () => {
      try {
        const res = await submitExamEnquiry(fd);
        if (res.ok) { setSent(data); return; }
        if (res.fieldErrors && Object.keys(res.fieldErrors).length) {
          setErrors(res.fieldErrors);
          const first = FIELD_ORDER.find((k) => res.fieldErrors?.[k]);
          if (first) document.getElementById(FIELD_ID[first])?.focus();
        } else setSubmitError(res.error);
      } catch {
        setSubmitError("We couldn't reach the server. Check your connection and try again.");
      }
    });
  }

  const errorCount = Object.values(errors).filter(Boolean).length;
  const err = (k: Fields) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": `${k}Err` });
  const clearOnInput = (k: Fields) => () => errors[k] && setErrors((s) => ({ ...s, [k]: undefined }));

  return (
    <>
      <datalist id="examSuggestions">
        {[...exams.map((x) => x.name), ...categories.map((c) => c.name)].map((n) => <option key={n} value={n} />)}
      </datalist>

      <div className={`modal-backdrop${info ? " show" : ""}`} onClick={(e) => e.target === e.currentTarget && closeAll()}>
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle" onKeyDown={trapTab}>
          <div className="modal-head"><span className="pill">PROTOTYPE PREVIEW</span><button type="button" className="close" aria-label="Close" onClick={closeAll}>✕</button></div>
          <h3 id="modalTitle">{info?.title}</h3>
          <div>{info?.text}</div>
          <div className="modal-actions"><button ref={infoOkRef} type="button" className="btn" onClick={closeAll}>Got it</button></div>
        </div>
      </div>

      <div className={`modal-backdrop${enquiry.open ? " show" : ""}`} id="enquiryModal" onClick={(e) => e.target === e.currentTarget && closeAll()}>
        <div className="modal enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiryTitle" onKeyDown={trapTab}>
          <div className="modal-head">
            <span className="pill">{interest === "programme" ? `GUARANTEED PASS · $${PROGRAMME.total}` : "TALK TO AN EXPERT"}</span>
            <button type="button" className="close" aria-label="Close" onClick={closeAll}>✕</button>
          </div>
          <div hidden={sent !== null}>
            <h3 id="enquiryTitle">Talk to an expert</h3>
            <p style={{ marginTop: 0 }}>Tell us about your exam. An expert will get back to you, check the programme suits you and take you through the full terms. You won&apos;t be asked to pay anything at this step.</p>
            {interest === "programme" && (
              <div className="checkout-summary">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                  <div><b>Guaranteed Pass Programme</b><br /><small>Total programme fee</small></div>
                  <div className="big">${PROGRAMME.total}</div>
                </div>
                <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 12 }}>
                  <span><b>${PROGRAMME.deposit}</b> <small>deposit after your briefing</small></span>
                  <span><b>${PROGRAMME.balance}</b> <small>only after you pass</small></span>
                </div>
              </div>
            )}
            <form key={enquiry.key} ref={formRef} id="enquiryForm" noValidate onSubmit={onSubmit}>
              <div className="booking-fields">
                <label>Full name<input id="eqName" name="name" autoComplete="name" placeholder="Full name" {...err("name")} onInput={clearOnInput("name")} /><span className="field-error" id="nameErr">{errors.name}</span></label>
                <label>Email address<input id="eqEmail" name="email" type="email" autoComplete="email" placeholder="you@example.com" {...err("email")} onInput={clearOnInput("email")} /><span className="field-error" id="emailErr">{errors.email}</span></label>
                <label>Exam or discipline<input id="eqExam" name="exam" list="examSuggestions" defaultValue={enquiry.exam} placeholder="Search or type any exam" {...err("exam")} onInput={clearOnInput("exam")} /><span className="field-error" id="examErr">{errors.exam}</span></label>
                <label>What do you need help with?
                  <select id="eqInterest" name="interest" value={interest} onChange={(e) => setInterest(e.target.value as Interest)}>
                    <option value="programme">Guaranteed Pass Programme</option>
                    <option value="tutoring">Tutoring with a specialist</option>
                    <option value="general">Something else / not sure yet</option>
                  </select>
                </label>
                <label>Preferred contact method
                  <select id="eqMethod" name="method" value={method} onChange={(e) => setMethod(e.target.value as Method)}>
                    <option value="email">Email</option><option value="whatsapp">WhatsApp</option><option value="phone">Phone call</option>
                  </select>
                </label>
                <label hidden={method === "email"}>Phone / WhatsApp number<input id="eqPhone" name="phone" type="tel" autoComplete="tel" placeholder="Include country code, e.g. +1 555 000 0000" {...err("phone")} onInput={clearOnInput("phone")} /><span className="field-error" id="phoneErr">{errors.phone}</span></label>
                <textarea id="eqMessage" name="message" maxLength={2000} placeholder="Anything else? Your exam date, previous attempts or topics you find hard (optional)" aria-label="Message (optional)" {...err("message")} onInput={clearOnInput("message")} />{errors.message && <span className="field-error" id="messageErr" style={{ gridColumn: "1 / -1" }}>{errors.message}</span>}
                <label className="hp-field" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <label className="consent"><input type="checkbox" id="eqConsent" name="consent" {...err("consent")} onChange={clearOnInput("consent")} /><span>I agree to be contacted about this enquiry. <span className="field-error" id="consentErr">{errors.consent}</span></span></label>
              {errorCount > 0 && <div className="form-error-summary" role="alert">Please fix {errorCount} {errorCount === 1 ? "field" : "fields"} to continue.</div>}
              {submitError && <div className="form-error-summary" role="alert" id="enquirySubmitError">{submitError}</div>}
              <div className="modal-actions"><button className="btn" type="submit" disabled={pending} aria-busy={pending || undefined}>{pending ? "Sending…" : "Talk to an Expert →"}</button><button className="btn secondary" type="button" onClick={closeAll}>Cancel</button></div>
              <p className="form-hint" style={{ fontSize: 11, color: "var(--muted)" }}>We use these details only to reply to this enquiry.</p>
            </form>
          </div>
          {sent && (
            <div className="enquiry-success" id="enquirySuccess">
              <div className="success-mark" aria-hidden="true">✓</div>
              <h4 ref={successRef} tabIndex={-1}>Your enquiry has been sent</h4>
              <p>Thanks, {sent.name.split(" ")[0]}. Here&apos;s your enquiry about <b>{INTEREST_LABEL[sent.interest]}</b> for <b>{sent.exam}</b>. An expert will contact you by {METHOD_LABEL[sent.method]}.</p>
              <div className="guarantee-note">You haven&apos;t paid or committed to anything. The expert will take you through the full terms before anything is agreed.</div>
              <div className="modal-actions">
                {WHATSAPP_NUMBER && <button className="btn" type="button" onClick={() => openWhatsApp(`Hello, I'm ${sent.name}. I'd like to talk to an expert about ${sent.interest === "programme" ? "the Guaranteed Pass Programme" : "exam preparation"} for ${sent.exam}.`)}>Continue on WhatsApp →</button>}
                <button className="btn secondary" type="button" onClick={closeAll}>Done</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="float-actions">
        <button className="gp-float" type="button" id="gpFloat" data-goto-programme aria-label="Guaranteed Pass Programme: see the price and talk to an expert">
          <span aria-hidden="true">✦</span><span>Guaranteed Pass<small>${PROGRAMME.total} · ${PROGRAMME.deposit} to begin</small></span>
        </button>
        <a className="whatsapp-float" href="#" id="whatsappBtn" aria-label="Contact us on WhatsApp"
          onClick={(e) => {
            e.preventDefault();
            if (WHATSAPP_NUMBER) openWhatsApp("Hello, I am interested in the Guaranteed Pass Programme. I would like help choosing my exam and talking to an expert.");
            else openInfo("WhatsApp isn't set up yet", "The WhatsApp button is ready, but the business number hasn't been added yet. Once NEXT_PUBLIC_YVO_WHATSAPP_NUMBER is set (with country code), this button will open a chat with a pre-filled enquiry.");
          }}>
          <span className="whatsapp-icon" aria-hidden="true">◔</span><span className="wa-label">WhatsApp</span>
        </a>
      </div>
    </>
  );
}
