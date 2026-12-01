import { NextResponse, type NextRequest } from "next/server";
import { todayIso } from "@/lib/date/todayIso";
import { renderNotificationEmail, sendEmail } from "@/lib/notifications/email";
import { evaluateAlerts } from "@/lib/notifications/evaluate";
import { createAdminClient } from "@/lib/supabase/admin";
import { logSupabaseError } from "@/lib/supabase/logError";

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

function appUrl(request: NextRequest): string {
  const env = process.env.NEXT_PUBLIC_APP_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (env) return env.startsWith("http") ? env : `https://${env}`;
  return request.nextUrl.origin;
}

function subjectForAlerts(
  maintenanceAlerts: ReturnType<typeof evaluateAlerts>["maintenanceAlerts"],
  documentAlerts: ReturnType<typeof evaluateAlerts>["documentAlerts"],
): string {
  const overdueOrUrgentMaintenance = maintenanceAlerts.find((item) => item.isOverdue || item.urgencyLevel === "urgent");
  if (overdueOrUrgentMaintenance) {
    return `Ojo con tu ${overdueOrUrgentMaintenance.nombre}`;
  }

  const doc = documentAlerts[0];
  if (doc) {
    const days = doc.daysRemaining;
    if (days < 0) return `${doc.label} vencido: pilas, parcero`;
    if (days === 0) return `Tu ${doc.label} vence hoy`;
    return `Tu ${doc.label} vence en ${days} ${days === 1 ? "día" : "días"}`;
  }

  return "Moto Copilot: tienes avisos pendientes";
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const type = request.nextUrl.searchParams.get("type") ?? "alerts";
  const referenceDate = todayIso(new Date());
  const baseUrl = appUrl(request);

  try {
    const admin = createAdminClient();
    const { data: motos, error: motosError } = await admin.from("motos").select("*");

    if (motosError) {
      logSupabaseError("notificaciones.motos", motosError);
      return NextResponse.json({ error: "Failed to load motos" }, { status: 500 });
    }

    let sent = 0;
    let scanned = 0;

    for (const moto of motos ?? []) {
      scanned += 1;
      const { data: userData, error: userError } = await admin.auth.admin.getUserById(moto.user_id);
      if (userError || !userData.user?.email) {
        if (userError) logSupabaseError("notificaciones.user", userError);
        continue;
      }

      const email = userData.user.email;

      if (type === "weekly-km") {
        const html = renderNotificationEmail({
          title: "¿Cuántos km marca tu moto hoy?",
          intro: `Parce, un dato rápido: tu ${moto.marca} ${moto.modelo} va en ${moto.km_actual} km. Actualízalo y tus estimaciones siguen precisas.`,
          items: [],
          ctaLabel: "Actualizar kilometraje",
          ctaUrl: `${baseUrl}/home`,
          footer: "Recibes este recordatorio semanal de Moto Copilot.",
        });
        await sendEmail({ to: email, subject: "¿Cuántos km marca tu moto hoy?", html });
        sent += 1;
        continue;
      }

      const [{ data: maintenances, error: mErr }, { data: kmRecords, error: kErr }] = await Promise.all([
        admin.from("maintenances").select("*").eq("moto_id", moto.id),
        admin.from("km_records").select("*").eq("moto_id", moto.id).order("created_at", { ascending: true }),
      ]);

      if (mErr || kErr) {
        if (mErr) logSupabaseError("notificaciones.maintenances", mErr);
        if (kErr) logSupabaseError("notificaciones.km", kErr);
        continue;
      }

      const { items, maintenanceAlerts, documentAlerts } = evaluateAlerts({
        referenceDate,
        moto,
        maintenances: maintenances ?? [],
        kmRecords: kmRecords ?? [],
      });

      if (items.length === 0) continue;

      const html = renderNotificationEmail({
        title: "Pilas con tu moto",
        intro: `Parce, revisamos tu ${moto.marca} ${moto.modelo} y hay cosas que necesitan tu ojo. No te olvides de ponerte al día.`,
        items,
        ctaLabel: "Ver mi moto",
        ctaUrl: `${baseUrl}/mantenimiento`,
        footer: "Recibes este aviso porque tienes mantenimientos o documentos próximos a vencer.",
      });
      await sendEmail({
        to: email,
        subject: subjectForAlerts(maintenanceAlerts, documentAlerts),
        html,
      });
      sent += 1;
    }

    return NextResponse.json({ ok: true, type, referenceDate, scanned, sent });
  } catch (cause) {
    logSupabaseError("notificaciones", cause);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
