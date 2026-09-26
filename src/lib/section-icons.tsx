import {
  GraduationCap,
  Store,
  Laptop2,
  ShieldCheck,
  Landmark,
  Globe2,
  HandCoins,
  BookOpen,
  Library,
  Compass,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  fafsa: GraduationCap,
  "study-in-usa": GraduationCap,
  marketplace: Store,
  "remote-work": Laptop2,
  verification: ShieldCheck,
  withdrawals: Landmark,
  proxies: Globe2,
  escrow: HandCoins,
  classes: GraduationCap,
  guides: BookOpen,
  resources: Library,
};

export function getSectionIcon(slug: string): LucideIcon {
  return MAP[slug] ?? Compass;
}

export function SectionIcon({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const Icon = MAP[slug] ?? Compass;
  return <Icon className={className} />;
}
