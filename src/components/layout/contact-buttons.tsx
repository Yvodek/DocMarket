"use client";

import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";

type Props = { telegramUrl: string | null; whatsappUrl: string | null };

const TG = "#229ED9";
const WA = "#25D366";

/** Inline button row — used in the site footer. */
export function ContactButtons({ telegramUrl, whatsappUrl }: Props) {
  if (!telegramUrl && !whatsappUrl) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {telegramUrl && (
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: TG }}
        >
          <Send className="h-4 w-4" /> Telegram
        </a>
      )}
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: WA }}
        >
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      )}
    </div>
  );
}

/** Floating bottom-right widget shown on every public page. */
export function ContactWidget({ telegramUrl, whatsappUrl }: Props) {
  const [open, setOpen] = useState(false);

  if (!telegramUrl && !whatsappUrl) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2 print:hidden">
      {open && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-2 shadow-card-hover">
          {telegramUrl && (
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-white/[.05]"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: TG }}
              >
                <Send className="h-4 w-4" />
              </span>
              Message on Telegram
            </a>
          )}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-white/[.05]"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: WA }}
              >
                <MessageCircle className="h-4 w-4" />
              </span>
              Message on WhatsApp
            </a>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close contact options" : "Text us"}
        className="flex h-14 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-black shadow-card-hover transition-transform hover:scale-[1.03]"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        {!open && "Text us"}
      </button>
    </div>
  );
}
