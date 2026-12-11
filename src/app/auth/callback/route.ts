import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import { getSupabaseEnv, hasSupabaseEnv } from "@/lib/supabase/env";
import { logSupabaseError } from "@/lib/supabase/logError";

function redirectTo(path: string, request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL(path, request.url));
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const errorParam = request.nextUrl.searchParams.get("error");

  if (errorParam !== null || code === null) {
    return redirectTo("/login?error=oauth", request);
  }

  if (!hasSupabaseEnv()) {
    return redirectTo("/login?error=oauth", request);
  }

  const { url, key } = getSupabaseEnv();
  let supabaseResponse = redirectTo("/onboarding", request);

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = redirectTo("/onboarding", request);
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error !== null || data.user === null) {
    if (error !== null) {
      logSupabaseError("auth.exchangeCodeForSession", error);
    }
    return redirectTo("/login?error=oauth", request);
  }

  const { data: moto, error: motoError } = await supabase
    .from("motos")
    .select("id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (motoError !== null) {
    logSupabaseError("auth.callback.motosSelect", motoError);
  }

  const destination = moto === null ? "/onboarding" : "/home";
  const finalResponse = NextResponse.redirect(new URL(destination, request.url));
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    finalResponse.cookies.set(cookie);
  });
  return finalResponse;
}
