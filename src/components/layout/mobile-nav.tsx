"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { SearchBar } from "@/components/layout/search-bar";

type Section = { slug: string; name: string; path: string };

export function MobileNav({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Close menu" : "Open menu"}
        className="flex h-10 w-10 items-center justify-center rounded-md text-ink hover:bg-white/[.06]"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div
          id="mobile-nav-panel"
          className="absolute inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-border bg-surface px-4 py-4 shadow-card"
        >
          <SearchBar className="mb-4" />
          <nav className="flex flex-col gap-1">
            {sections.map((s) => (
              <Link
                key={s.slug}
                href={s.path}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-ink hover:bg-white/[.06]"
                onClick={() => setOpen(false)}
              >
                {s.name}
              </Link>
            ))}
          </nav>
          <Link
            href="/classes"
            onClick={() => setOpen(false)}
            className="mt-3 block rounded-full bg-primary px-4 py-2.5 text-center text-sm font-semibold text-black"
          >
            Book a class
          </Link>
        </div>
      )}
    </div>
  );
}
