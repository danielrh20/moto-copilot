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

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalizedEmail = email.trim();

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
        const { error: signInError } =
          await supabase.auth.signInWithPassword({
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

      setPending(false);
      router.replace("/onboarding");
    } catch (cause: unknown) {
      logSupabaseError("auth.submit", cause);
      setError("Supabase no está configurado o no está disponible");
    } finally {
      setPending(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <BigInput
          label="Email"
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
        <PillButton type="submit" disabled={pending} className="w-full">
          {pending ? "Procesando..." : isLogin ? "Entrar" : "Crear cuenta"}
        </PillButton>
      </form>
      <p className="mt-6 text-center text-sm text-[#929894]">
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
