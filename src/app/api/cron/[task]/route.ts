import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  runAllAutomations,
  runExpireStaleBookings,
  runPublishScheduled,
  runClassReminders,
} from "@/lib/automations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ task: string }> };

// Hit this from a real scheduler (system cron, GitHub Actions, a hosting
// cron) once every 15-60 min:
//   curl -H "Authorization: Bearer $CRON_SECRET" https://your-site/api/cron/all
async function authorize(request: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const head = await headers();
  const bearer = head.get("authorization");
  if (bearer === `Bearer ${secret}`) return true;
  const key = new URL(request.url).searchParams.get("key");
  return key === secret;
}

async function handle(request: Request, ctx: Ctx) {
  if (!(await authorize(request))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { task } = await ctx.params;
  try {
    switch (task) {
      case "all":
        return NextResponse.json({ ok: true, ...(await runAllAutomations()) });
      case "expire-bookings":
        return NextResponse.json({ ok: true, expired: await runExpireStaleBookings() });
      case "publish-scheduled":
        return NextResponse.json({ ok: true, published: await runPublishScheduled() });
      case "class-reminders":
        return NextResponse.json({ ok: true, reminders: await runClassReminders() });
      default:
        return NextResponse.json({ error: "unknown task" }, { status: 404 });
    }
  } catch (err) {
    console.error("[cron] task failed:", task, err);
    return NextResponse.json({ error: "task failed" }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
