"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const ESTADO = {
  cargando: "Consultando resultados en vivo...",
  vacio: "No hay partidos en vivo en las competiciones disponibles.",
  error: "Los resultados en vivo no están disponibles temporalmente.",
};

export default function EnVivoPredicciones() {
  const [datos, setDatos] = useState(null);
  const [estado, setEstado] = useState("cargando");
  const [actualizacion, setActualizacion] = useState(null);
  const consultando = useRef(false);

  useEffect(() => {
    let activo = true;

    async function actualizar() {
      if (consultando.current) return;
      consultando.current = true;
      try {
        const respuesta = await fetch("/api/en-vivo-espn", { cache: "no-store" });
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        const nuevo = await respuesta.json();
        if (!activo) return;
        setDatos(nuevo);
        setActualizacion(nuevo.actualizacion || new Date().toISOString());
        setEstado(Array.isArray(nuevo.partidos) && nuevo.partidos.length ? "listo" : "vacio");
      } catch {
        if (activo) setEstado("error");
      } finally {
        consultando.current = false;
      }
    }

    actualizar();
    const reloj = setInterval(() => {
      if (!document.hidden) actualizar();
    }, 60000);

    return () => {
      activo = false;
      clearInterval(reloj);
    };
  }, []);

  const partidos = datos?.partidos || [];
  const horaActualizacion = actualizacion
    ? new Intl.DateTimeFormat("es-BO", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/La_Paz",
      }).format(new Date(actualizacion))
    : null;

  return (
    <section aria-labelledby="titulo-en-vivo" className="mb-6 overflow-hidden rounded-xl border border-red-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,.05)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
          </span>
          <h2 id="titulo-en-vivo" className="text-sm font-black uppercase tracking-wide text-slate-900">
            En vivo
          </h2>
          {partidos.length > 0 && (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">
              {partidos.length}
            </span>
          )}
        </div>
        {horaActualizacion && (
          <p className="text-[11px] text-slate-500">Actualizado {horaActualizacion}</p>
        )}
      </div>

      {estado !== "listo" ? (
        <p className="px-4 py-5 text-sm text-slate-500">
          {ESTADO[estado]}
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {partidos.map((partido) => (
            <Link
              key={`${partido.liga}-${partido.id}`}
              href={partido.href || "/mas-ligas"}
              className="grid gap-3 px-4 py-3 hover:bg-slate-50 sm:grid-cols-[110px_minmax(0,1fr)_90px]"
            >
              <div className="text-xs">
                <p className="font-bold text-oro-700">{partido.liga}</p>
                <p className="mt-1 font-extrabold text-red-600">
                  {partido.minutoVivo ? `${partido.minutoVivo}` : "EN VIVO"}
                </p>
              </div>
              <div className="min-w-0 text-sm">
                <p className="truncate font-bold">{partido.local?.nombre}</p>
                <p className="mt-1 truncate font-bold">{partido.visitante?.nombre}</p>
              </div>
              <div className="flex items-center justify-end gap-3 text-lg font-black text-slate-900">
                <span>{partido.goles?.local ?? "-"}</span>
                <span className="text-slate-300">—</span>
                <span>{partido.goles?.visitante ?? "-"}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
