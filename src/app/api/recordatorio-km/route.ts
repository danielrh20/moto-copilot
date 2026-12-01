import { NextResponse, type NextRequest } from "next/server";
import { todayIso } from "@/lib/date/todayIso";
import { renderNotificationEmail, sendEmail } from "@/lib/notifications/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { logSupabaseError } from "@/lib/supabase/logError";

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

function appUrl(request: NextRequest): string {
  const env = process.env.NEXT_PUBLIC_APP_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (env) return env.startsWith("http") ? env : `https://${env}`;
  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const referenceDate = todayIso(new Date());
  const baseUrl = appUrl(request);

  try {
    const admin = createAdminClient();
    const { data: motos, error: motosError } = await admin.from("motos").select("*");
    if (motosError) {
      logSupabaseError("recordatorio-km.motos", motosError);
      return NextResponse.json({ error: "Failed to load motos" }, { status: 500 });
    }

    let sent = 0;
    let scanned = 0;

    for (const moto of motos ?? []) {
      scanned += 1;
      const { data: userData, error: userError } = await admin.auth.admin.getUserById(moto.user_id);
      if (userError || !userData.user?.email) {
        if (userError) logSupabaseError("recordatorio-km.user", userError);
        continue;
      }

      const html = renderNotificationEmail({
        title: "¿Cuántos km marca tu moto hoy?",
        intro: "Un dato rápido y tus estimaciones siguen precisas. Actualiza el kilometraje de tu moto y Moto Copilot se encarga del resto.",
        items: [],
        ctaLabel: "Actualizar kilometraje",
        ctaUrl: `${baseUrl}/home`,
        footer: "Recibes este recordatorio semanal de Moto Copilot.",
      });

      await sendEmail({
        to: userData.user.email,
        subject: "¿Cuántos km marca tu moto hoy?",
        html,
      });
      sent += 1;
    }

    return NextResponse.json({ ok: true, type: "weekly-km", referenceDate, scanned, sent });
  } catch (cause) {
    logSupabaseError("recordatorio-km", cause);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
