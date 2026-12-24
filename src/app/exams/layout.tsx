// YvoExams lives outside the (site) route group on purpose: it keeps the approved
// V4 design (own header, footer and floating actions) instead of DocMarket's.
// Its styles are scoped under `.yvo` so they cannot leak into other routes.
import "./yvoexams-v4.css";
import "./yvoexams-app.css";
import { YvoFooter, YvoHeader } from "@/components/yvoexams/yvo-chrome";
import { YvoShell } from "@/components/yvoexams/yvo-shell";

export default function YvoExamsLayout({ children }: LayoutProps<"/exams">) {
  return (
    <div className="yvo">
      <a className="sr-only" href="#main">Skip to content</a>
      <YvoHeader />
      <main id="main">{children}</main>
      <YvoFooter />
      <YvoShell />
    </div>
  );
}
