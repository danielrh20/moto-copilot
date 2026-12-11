"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BigInput } from "@/components/ui/BigInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { createClient } from "@/lib/supabase/client";
import { logSupabaseError } from "@/lib/supabase/logError";

export interface AuthFormProps {
  readonly mode: "login" | "register";
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
      <path
        fill="#4285F4"
        d="M21.805 10.023h-9.63v3.955h5.542c-.24 1.29-.964 2.384-2.05 3.118v2.59h3.317c1.942-1.788 3.061-4.423 3.061-7.553 0-.73-.065-1.43-.24-2.11Z"
      />
      <path
        fill="#34A853"
        d="M12.175 21.8c2.78 0 5.112-.92 6.816-2.49l-3.318-2.59c-.92.617-2.097.982-3.498.982-2.69 0-4.97-1.816-5.784-4.258H2.96v2.673A9.996 9.996 0 0 0 12.175 21.8Z"
      />
      <path
        fill="#FBBC05"
        d="M6.391 13.444a6.01 6.01 0 0 1-.314-1.9c0-.659.114-1.297.314-1.9V6.971H2.96A9.996 9.996 0 0 0 1.9 11.544c0 1.614.386 3.141 1.06 4.573l3.431-2.673Z"
      />
      <path
        fill="#EA4335"
        d="M12.175 5.386c1.513 0 2.868.52 3.936 1.542l2.954-2.954C17.283 2.31 14.951 1.3 12.175 1.3A9.996 9.996 0 0 0 2.96 6.971l3.431 2.673c.814-2.442 3.094-4.258 5.784-4.258Z"
      />
    </svg>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const isLogin = mode === "login";
  const busy = pending || googlePending;

  async function handleGoogle() {
    if (busy) return;
    setError(null);
    setGooglePending(true);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });

      if (oauthError) {
        logSupabaseError("auth.signInWithOAuth", oauthError);
        setError("No se pudo continuar con Google");
        setGooglePending(false);
      }
    } catch (cause: unknown) {
      logSupabaseError("auth.google", cause);
      setError("Supabase no está configurado o no está disponible");
      setGooglePending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalizedEmail = email.trim();
    const normalizedName = name.trim();

    if (!isLogin && normalizedName.length < 2) {
      setError("Introduce tu nombre completo");
      return;
    }

    if (!normalizedEmail.includes("@")) {
      setError("Introduce un email válido");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setPending(true);

    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (signInError) {
          logSupabaseError("auth.signInWithPassword", signInError);
          setError("Credenciales inválidas");
          return;
        }

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError !== null || user === null) {
          if (authError !== null) {
            logSupabaseError("auth.getUser", authError);
          }
          setError("No se pudo verificar la sesión");
          return;
        }

        const { data: moto, error: motoError } = await supabase
          .from("motos")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (motoError !== null) {
          logSupabaseError("auth.motosSelect", motoError);
          setError("No se pudo consultar tu moto");
          return;
        }

        setPending(false);
        router.replace(moto === null ? "/onboarding" : "/home");
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: normalizedName },
        },
      });

      if (signUpError) {
        logSupabaseError("auth.signUp", signUpError);
        setError("No se pudo crear la cuenta");
        return;
      }

      if (data.session === null) {
        setError("Revisa tu email para confirmar la cuenta");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        data: { full_name: normalizedName },
      });

      if (updateError !== null) {
        logSupabaseError("auth.updateUserName", updateError);
      }

      setPending(false);
      router.replace("/onboarding");
    } catch (cause: unknown) {
      logSupabaseError("auth.submit", cause);
      setError("Supabase no está configurado o no está disponible");
    } finally {
      setPending(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => void handleGoogle()}
          disabled={busy}
          className="flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-white/15 bg-white/5 px-6 font-bold text-[#F5F5F5] transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GoogleIcon />
          {googlePending ? "Conectando..." : "Continuar con Google"}
        </button>

        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">
            o
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {!isLogin && (
            <BigInput
              label="Nombre completo"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="text-2xl"
            />
          )}
          <BigInput
            label="Correo"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="text-2xl"
          />
          <BigInput
            label="Contraseña"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="text-2xl"
          />
          {error !== null && (
            <p role="alert" className="text-center text-sm text-[#FF5D5D]">
              {error}
            </p>
          )}
          <PillButton type="submit" disabled={busy} className="w-full">
            {pending ? "Procesando..." : isLogin ? "Entrar" : "Registrarse"}
          </PillButton>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-[#A3A3A3]">
        {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-bold text-[#C1EB1D] underline-offset-4 hover:underline"
        >
          {isLogin ? "Regístrate" : "Inicia sesión"}
        </Link>
      </p>
    </GlassCard>
  );
}
