import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBar({
  size = "md",
  className,
  placeholder = "What are you looking for?",
  autoFocus,
  defaultValue,
}: {
  size?: "md" | "lg";
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  defaultValue?: string;
}) {
  return (
    <form
      action="/search"
      method="GET"
      className={cn("relative w-full", className)}
      role="search"
    >
      <Search
        className={cn(
          "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-subtle",
          size === "lg" ? "h-5 w-5" : "h-4 w-4"
        )}
      />
      <input
        type="search"
        name="q"
        maxLength={150}
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label="Search the site"
        className={cn(
          "w-full rounded-full border border-border-strong bg-surface text-ink placeholder:text-ink-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25",
          size === "lg" ? "h-14 pl-12 pr-4 text-base" : "h-11 pl-10 pr-4 text-sm"
        )}
      />
    </form>
  );
}
