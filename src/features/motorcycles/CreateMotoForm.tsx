"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BigInput } from "@/components/ui/BigInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { createMoto } from "@/features/motorcycles/actions";

export function CreateMotoForm() {
  const router = useRouter();
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState("");
  const [kmActual, setKmActual] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const anioValue = anio.trim() === "" ? null : Number(anio);
    const kmValue = Number(kmActual);

    if (anioValue !== null && !Number.isFinite(anioValue)) {
      setError("El año no es válido");
      return;
    }

    if (!Number.isFinite(kmValue)) {
      setError("El kilometraje no es válido");
      return;
    }

    setPending(true);

    try {
      const result = await createMoto({
        marca,
        modelo,
        anio: anioValue,
        kmActual: kmValue,
      });

      if (result.error !== null) {
        setError(result.error);
        return;
      }

      router.replace("/home");
      router.refresh();
    } catch {
      setError("No se pudo guardar la moto");
    } finally {
      setPending(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <BigInput
          label="Marca"
          type="text"
          autoComplete="off"
          value={marca}
          onChange={(event) => setMarca(event.target.value)}
          className="text-2xl"
        />
        <BigInput
          label="Modelo"
          type="text"
          autoComplete="off"
          value={modelo}
          onChange={(event) => setModelo(event.target.value)}
          className="text-2xl"
        />
        <div className="grid grid-cols-2 gap-4">
          <BigInput
            label="Año"
            type="number"
            placeholder="2024"
            value={anio}
            onChange={(event) => setAnio(event.target.value)}
            className="text-2xl"
          />
          <BigInput
            label="Km actual"
            type="number"
            placeholder="0"
            value={kmActual}
            onChange={(event) => setKmActual(event.target.value)}
            className="text-2xl"
          />
        </div>
        {error !== null && (
          <p role="alert" className="text-center text-sm text-[#FF5D5D]">
            {error}
          </p>
        )}
        <PillButton type="submit" disabled={pending} className="w-full">
          {pending ? "Guardando..." : "Crear moto"}
        </PillButton>
      </form>
    </GlassCard>
  );
}
