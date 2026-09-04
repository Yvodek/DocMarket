import { prisma } from "@/lib/prisma";
import type { AnalyticsEventType } from "@/generated/prisma/enums";

// Fire-and-forget analytics (spec section 29). Never awaited by a render,
// never throws into a request. Privacy-conscious: no PII, just a random
// visitor cookie id and coarse entity references.
export function trackEvent(input: {
  type: AnalyticsEventType;
  path?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  query?: string | null;
  visitorId?: string | null;
  referrer?: string | null;
}): void {
  prisma.analyticsEvent
    .create({
      data: {
        type: input.type,
        path: input.path ?? null,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        query: input.query ? input.query.slice(0, 200) : null,
        visitorId: input.visitorId ?? null,
        referrer: input.referrer ? input.referrer.slice(0, 300) : null,
      },
    })
    .catch((err) => console.error("[analytics] failed to record event:", err));
}
