"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { GlassCard } from "@/components/ui/GlassCard";
import { createClient } from "@/lib/supabase/client";
import { logSupabaseError } from "@/lib/supabase/logError";
import { cn } from "@/lib/utils/cn";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
      <path fill="#4285F4" d="M21.805 10.023h-9.63v3.955h5.542c-.24 1.29-.964 2.384-2.05 3.118v2.59h3.317c1.942-1.788 3.061-4.423 3.061-7.553 0-.73-.065-1.43-.24-2.11Z" />
      <path fill="#34A853" d="M12.175 21.8c2.78 0 5.112-.92 6.816-2.49l-3.318-2.59c-.92.617-2.097.982-3.498.982-2.69 0-4.97-1.816-5.784-4.258H2.96v2.673A9.996 9.996 0 0 0 12.175 21.8Z" />
      <path fill="#FBBC05" d="M6.391 13.444a6.01 6.01 0 0 1-.314-1.9c0-.659.114-1.297.314-1.9V6.971H2.96A9.996 9.996 0 0 0 1.9 11.544c0 1.614.386 3.141 1.06 4.573l3.431-2.673Z" />
      <path fill="#EA4335" d="M12.175 5.386c1.513 0 2.868.52 3.936 1.542l2.954-2.954C17.283 2.31 14.951 1.3 12.175 1.3A9.996 9.996 0 0 0 2.96 6.971l3.431 2.673c.814-2.442 3.094-4.258 5.784-4.258Z" />
    </svg>
  );
}

interface FieldProps {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onBlur: () => void;
  readonly type?: string;
  readonly autoComplete?: string;
  readonly inputMode?: "text" | "numeric" | "email" | "tel";
  readonly prefix?: string;
  readonly hint?: string;
  readonly touched: boolean;
  readonly valid: boolean;
  readonly error?: string;
  readonly maxLength?: number;
}

function Field({
  id, label, value, onChange, onBlur, type = "text", autoComplete, inputMode, prefix, hint, touched, valid, error, maxLength,
}: FieldProps) {
  const showState = touched && value.length > 0;
  const showError = touched && !valid && value.length > 0;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">
        {label}
      </label>
      <div
        className={cn(
          "flex min-h-12 items-center rounded-2xl border bg-[#131313]/60 px-4 transition-[border-color,box-shadow] duration-150 ease-out",
          "focus-within:outline focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-[#C1EB1D]",
          showState && valid ? "border-[#9BD94A]/70" : showError ? "border-[#FF5D5D]/70" : "border-white/10",
        )}
      >
        {prefix ? <span className="mr-2 shrink-0 text-sm font-semibold text-[#A3A3A3]">{prefix}</span> : null}
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="min-w-0 flex-1 bg-transparent py-3 text-base text-[#F5F5F5] outline-none placeholder:text-[#5A5A5A]"
          placeholder={label}
          aria-invalid={showError}
          aria-describedby={hint || error ? `${id}-hint` : undefined}
        />
        {showState && valid ? <span aria-hidden="true" className="ml-2 h-2 w-2 shrink-0 rounded-full bg-[#9BD94A]" /> : null}
      </div>
      {showError && error ? (
        <p id={`${id}-hint`} className="text-xs text-[#FF8A8A]">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[#A3A3A3]">{hint}</p>
      ) : null}
    </div>
  );
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

export function RegisterForm() {
  const router = useRouter();
  const reduced = useReducedMotion() === true;
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [cedula, setCedula] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  const touch = (key: string) => setTouched((t) => (t[key] ? t : { ...t, [key]: true }));

  const v = useMemo(() => {
    const nombreOk = nombre.trim().length >= 2;
    const apellidoOk = apellido.trim().length >= 2;
    const cedulaOk = /^\d{6,12}$/.test(cedula.trim());
    const telOk = /^\d{10}$/.test(telefono.trim());
    const emailOk = isEmail(email);
    const passOk = password.length >= 6;
    return { nombreOk, apellidoOk, cedulaOk, telOk, emailOk, passOk, all: nombreOk && apellidoOk && cedulaOk && telOk && emailOk && passOk };
  }, [nombre, apellido, cedula, telefono, email, password]);

  const busy = pending || googlePending;

  async function handleGoogle() {
    if (busy) return;
    setError(null);
    setGooglePending(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: oauthError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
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
    setTouched({ nombre: true, apellido: true, cedula: true, telefono: true, email: true, password: true });
    if (!v.all) { setError("Revisa los campos marcados"); return; }
    setError(null);
    setPending(true);
    try {
      const supabase = createClient();
      const fullName = `${nombre.trim()} ${apellido.trim()}`.trim();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            cedula: cedula.trim(),
            telefono: `+57${telefono.trim()}`,
          },
        },
      });
      if (signUpError) { logSupabaseError("auth.signUp", signUpError); setError("No se pudo crear la cuenta"); return; }
      if (data.session === null) { setError("Revisa tu correo para confirmar la cuenta"); return; }
      const userId = data.user?.id;
      if (userId) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: userId,
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          cedula: cedula.trim(),
          telefono: `+57${telefono.trim()}`,
          email: email.trim(),
          updated_at: new Date().toISOString(),
        });
        if (profileError) logSupabaseError("auth.upsertProfile", profileError);
      }
      router.replace("/onboarding");
    } catch (cause: unknown) {
      logSupabaseError("auth.register", cause);
      setError("Supabase no está configurado o no está disponible");
    } finally {
      setPending(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="space-y-6">
        <button type="button" onClick={() => void handleGoogle()} disabled={busy} className="flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-white/15 bg-white/5 px-6 font-bold text-[#F5F5F5] transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50">
          <GoogleIcon />
          {googlePending ? "Conectando..." : "Continuar con Google"}
        </button>

        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">o</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field id="nombre" label="Nombre" value={nombre} onChange={setNombre} onBlur={() => touch("nombre")} autoComplete="given-name" touched={!!touched.nombre} valid={v.nombreOk} error="Mínimo 2 caracteres" />
            <Field id="apellido" label="Apellido" value={apellido} onChange={setApellido} onBlur={() => touch("apellido")} autoComplete="family-name" touched={!!touched.apellido} valid={v.apellidoOk} error="Mínimo 2 caracteres" />
          </div>
          <Field id="cedula" label="Cédula" value={cedula} onChange={(val) => setCedula(val.replace(/\D/g, ""))} onBlur={() => touch("cedula")} inputMode="numeric" autoComplete="off" touched={!!touched.cedula} valid={v.cedulaOk} error="6 a 12 dígitos" maxLength={12} hint="Solo números" />
          <Field id="telefono" label="Teléfono" value={telefono} onChange={(val) => setTelefono(val.replace(/\D/g, ""))} onBlur={() => touch("telefono")} inputMode="numeric" autoComplete="tel-national" prefix="+57" touched={!!touched.telefono} valid={v.telOk} error="10 dígitos" maxLength={10} hint="Número celular de 10 dígitos" />
          <Field id="email" label="Correo" value={email} onChange={setEmail} onBlur={() => touch("email")} type="email" inputMode="email" autoComplete="email" touched={!!touched.email} valid={v.emailOk} error="Correo no válido" />
          <Field id="password" label="Contraseña" value={password} onChange={setPassword} onBlur={() => touch("password")} type="password" autoComplete="new-password" touched={!!touched.password} valid={v.passOk} error="Mínimo 6 caracteres" hint="Mínimo 6 caracteres" />

          {error !== null && <p role="alert" className="text-center text-sm text-[#FF5D5D]">{error}</p>}

          <motion.button type="submit" disabled={busy} whileTap={reduced || busy ? undefined : { scale: 0.98 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#C1EB1D] px-6 font-bold text-black transition-[filter,opacity] duration-150 ease-out hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none">
            {pending ? "Creando cuenta..." : "Registrarse"}
          </motion.button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-[#A3A3A3]">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-bold text-[#C1EB1D] underline-offset-4 hover:underline">Inicia sesión</Link>
      </p>
    </GlassCard>
  );
}

