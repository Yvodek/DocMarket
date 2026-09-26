"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { contactChannels, hasContactChannels, type ContactSettings, type Channel } from "@/lib/contact-config";

function ChannelIcon({channel}: {channel: Channel}) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0" fill="currentColor">{channel === "telegram" ? <path d="M21.8 3.5 18.4 20c-.3 1.2-1 1.5-2 .9l-5.2-3.8-2.5 2.4c-.3.3-.6.6-1.2.6l.4-5.3L17.5 6c.4-.4-.1-.6-.6-.3L5.1 13.1.9 11.8c-.9-.3-.9-.9.2-1.3L20 3.2c.9-.3 1.9.2 1.8.3Z"/> : <><path fillRule="evenodd" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 0 1 12 3.8Z"/><path d="M8.4 6.9c-.3-.1-.6 0-.9.3-.6.6-.8 1.3-.6 2.2.4 2.7 3.8 6.3 6.7 7 .9.2 2.2-.2 2.6-1 .2-.4.3-1 .2-1.2l-2.3-1.1c-.3-.1-.4 0-.6.3l-.8 1c-1.5-.6-2.8-1.8-3.5-3.2l.7-.9c.2-.3.2-.5.1-.8L9 7.2c-.1-.2-.3-.3-.6-.3Z"/></>}</svg>;
}
export function ContactButtons({settings}: {settings: ContactSettings}) {
  return <div className="flex flex-wrap gap-3">{contactChannels(settings).map(item => <a key={item.channel} href={item.href} target="_blank" rel="noopener noreferrer" className={"inline-flex min-h-11 max-w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white outline-offset-4 motion-safe:transition-colors " + (item.channel === "whatsapp" ? "bg-[#147d48] hover:bg-[#11673c]" : "bg-[#1478a8] hover:bg-[#10648d]")}><ChannelIcon channel={item.channel}/><span className="min-w-0 break-words"><span className="block text-xs font-normal opacity-90">{item.name}</span>{item.text}</span></a>)}</div>;
}
const ContactContext = createContext<{settings: ContactSettings; open: boolean; id: string; toggle: (trigger: HTMLElement) => void} | null>(null);
export function ContactHelpTrigger() {
  const context = useContext(ContactContext);
  if (!context || !context.settings.showHeader || !hasContactChannels(context.settings)) return null;
  return <button type="button" aria-expanded={context.open} aria-controls={context.id} aria-haspopup="dialog" onClick={e => context.toggle(e.currentTarget)} className="rounded-md px-3 py-2 text-sm font-medium text-primary outline-offset-4">{context.settings.floatingText}</button>;
}
export function ContactSystem({settings, children}: {settings: ContactSettings; children: ReactNode}) {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const id = useId(); const panel = useRef<HTMLDivElement>(null); const closeButton = useRef<HTMLButtonElement>(null); const trigger = useRef<HTMLElement | null>(null);
  const available = hasContactChannels(settings);
  const visible = open && available;
  function close() { setOpen(false); trigger.current?.focus(); }
  useEffect(() => {
    const focus = () => setTyping(!!document.activeElement?.matches('input,textarea,select,[contenteditable="true"]'));
    document.addEventListener("focusin", focus); document.addEventListener("focusout", focus);
    return () => {document.removeEventListener("focusin", focus); document.removeEventListener("focusout", focus);};
  }, []);
  useEffect(() => {
    if (!visible) return;
    closeButton.current?.focus();
    const key = (event: KeyboardEvent) => { if(event.key === "Escape") {setOpen(false); trigger.current?.focus();} };
    const outside = (event: PointerEvent) => {if(!panel.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setOpen(false);};
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", outside);
    return () => {document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside);};
  }, [visible]);
  const toggle = (element: HTMLElement) => {trigger.current = element; setOpen(value => !value);};
  return <ContactContext.Provider value={{settings,open:visible,id,toggle}}><div className={"flex min-h-screen flex-col " + (available && settings.floatingEnabled ? "pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-0" : "")}>
    {children}
    {available && <div ref={panel} className={"fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3 print:hidden " + (typing && !visible ? "hidden sm:flex" : "")}>
      {visible && <div id={id} role="dialog" aria-labelledby={id+"-title"} aria-describedby={id+"-description"} className="max-h-[calc(100dvh-11rem)] w-96 max-w-full overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-card-hover">
        <div className="flex items-start justify-between gap-3"><h2 id={id+"-title"} className="pt-2 font-display text-lg font-semibold text-ink break-words">{settings.mainMessage}</h2><button ref={closeButton} type="button" aria-label="Close contact options" onClick={close} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-white/10"><X className="h-5 w-5"/></button></div>
        <p id={id+"-description"} className="mb-5 mt-2 text-sm leading-relaxed text-ink-muted break-words">{settings.shortDescription}</p><ContactButtons settings={settings}/>
      </div>}
      {settings.floatingEnabled && <button type="button" data-contact-floating aria-expanded={visible} aria-controls={id} aria-haspopup="dialog" onClick={e=>toggle(e.currentTarget)} className="flex min-h-12 max-w-full items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-black shadow-card-hover outline-offset-4 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"><MessageCircle aria-hidden="true" className="h-5 w-5 shrink-0"/><span className="break-words">{settings.floatingText}</span></button>}
    </div>}
  </div></ContactContext.Provider>;
}
export function ContactPlacement({settings, sectionPaths}: {settings: ContactSettings; sectionPaths: string[]}) {
  const path = usePathname();
  const section = sectionPaths.includes(path);
  const resource = path.startsWith("/guides/") || path.startsWith("/resources/") || sectionPaths.some(root => path.startsWith(root+"/"));
  // Homepage contact placement is ordered by Homepage Manager.
  if (path === "/" || !hasContactChannels(settings) || !(section && settings.showSections || !section && resource && settings.showGuides)) return null;
  return <section aria-label={settings.sectionTitle} className="mx-auto my-10 w-[calc(100%-2rem)] max-w-6xl rounded-2xl border border-border bg-surface p-6 sm:p-8"><h2 className="font-display text-2xl font-semibold text-ink break-words">{settings.sectionTitle}</h2><p className="my-4 max-w-2xl text-ink-muted break-words">{settings.sectionDescription}</p><ContactButtons settings={settings}/></section>;
}
