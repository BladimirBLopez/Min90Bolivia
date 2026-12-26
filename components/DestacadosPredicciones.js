"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import LogoEquipoExterno from "@/components/LogoEquipoExterno";

const detalleHref = (partido) =>
  `/evento/${encodeURIComponent(partido.deporte)}/${encodeURIComponent(partido.ligaCodigo)}/${encodeURIComponent(partido.id)}`;

const horaPartido = (fecha) => {
  const valor = Date.parse(fecha);
  if (!Number.isFinite(valor)) return "Por confirmar";
  return new Intl.DateTimeFormat("es-BO", {
    timeZone: "America/La_Paz",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(valor));
};

export default function DestacadosPredicciones() {
  const [partidos, setPartidos] = useState([]);
  const carrusel = useRef(null);

  useEffect(() => {
    let activo = true;
    fetch("/api/en-vivo-todos", { cache: "no-store" })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        return respuesta.json();
      })
      .then((datos) => {
        if (activo) setPartidos(
          (Array.isArray(datos.partidos) ? datos.partidos : [])
            .filter((partido) => partido.fecha)
        );
      })
      .catch(() => {
        if (activo) setPartidos([]);
      });
    return () => { activo = false; };
  }, []);

  const proximos = useMemo(
    () => partidos
      .filter((partido) => partido.fase === "pre")
      .filter((partido, index, lista) =>
        lista.findIndex((item) => item.liga === partido.liga && item.id === partido.id) === index)
      .slice(0, 12),
    [partidos]
  );
  const otrosProximos = useMemo(
    () => partidos
      .filter((partido) => partido.fase === "pre")
      .filter((partido) => !proximos.some((destacado) =>
        destacado.liga === partido.liga && destacado.id === partido.id))
      .slice(0, 8),
    [partidos, proximos]
  );
  const resultados = useMemo(
    () => partidos
      .filter((partido) => partido.fase === "post")
      .slice(0, 8),
    [partidos]
  );

  const desplazar = (direccion) => {
    carrusel.current?.scrollBy({
      left: direccion * Math.min(carrusel.current.clientWidth * 0.85, 760),
      behavior: "smooth",
    });
  };

  if (!proximos.length && !otrosProximos.length && !resultados.length) return null;

  return (
    <section className="mb-6 space-y-6">
      {proximos.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-950">Partidos destacados</h2>
            <div className="flex gap-2">
              <button type="button" aria-label="Anterior" onClick={() => desplazar(-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm">
                <ChevronLeft size={18} />
              </button>
              <button type="button" aria-label="Siguiente" onClick={() => desplazar(1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div ref={carrusel} className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {proximos.map((partido) => (
              <Link
                key={`${partido.liga}-${partido.id}`}
                href={detalleHref(partido)}
                className="w-[235px] shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="bg-[#081827] px-3 py-2 text-center">
                  <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#D8B45A]">{partido.liga}</p>
                  <p className="mt-1 text-xs font-bold text-white">{horaPartido(partido.fecha)}</p>
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-5 text-center">
                  <div className="flex min-w-0 flex-col items-center gap-2">
                    <LogoEquipoExterno src={partido.local?.logo} nombre={partido.local?.nombre} className="h-10 w-10" />
                    <p className="line-clamp-2 text-xs font-bold leading-4">{partido.local?.nombre}</p>
                  </div>
                  <p className="text-sm font-black text-slate-400">vs</p>
                  <div className="flex min-w-0 flex-col items-center gap-2">
                    <LogoEquipoExterno src={partido.visitante?.logo} nombre={partido.visitante?.nombre} className="h-10 w-10" />
                    <p className="line-clamp-2 text-xs font-bold leading-4">{partido.visitante?.nombre}</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 px-3 py-2 text-center text-xs font-bold text-oro-700">
                  Ver partido
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {otrosProximos.length > 0 && (
        <div>
          <h2 className="mb-3 text-xl font-black text-[#C73B4F]">Vista previa</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {otrosProximos.slice(0, 4).map((partido) => (
              <Link key={`${partido.liga}-${partido.id}-preview`} href={detalleHref(partido)} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-oro-700">{partido.liga}</p>
                <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                  <div className="flex min-w-0 flex-col items-center gap-1.5">
                    <LogoEquipoExterno src={partido.local?.logo} nombre={partido.local?.nombre} className="h-9 w-9" />
                    <p className="line-clamp-2 text-xs font-black leading-4">{partido.local?.nombre}</p>
                  </div>
                  <p className="text-xs font-black text-slate-400">vs</p>
                  <div className="flex min-w-0 flex-col items-center gap-1.5">
                    <LogoEquipoExterno src={partido.visitante?.logo} nombre={partido.visitante?.nombre} className="h-9 w-9" />
                    <p className="line-clamp-2 text-xs font-black leading-4">{partido.visitante?.nombre}</p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {horaPartido(partido.fecha)} · Consulta datos y tendencias disponibles.
                </p>
                <p className="mt-3 text-xs font-bold text-oro-700">Ver vista previa →</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {resultados.length > 0 && (
        <div>
          <h2 className="mb-3 text-xl font-black text-slate-950">Resultados</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {resultados.map((partido) => (
              <Link key={`${partido.liga}-${partido.id}-resultado`} href={detalleHref(partido)} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-oro-700">{partido.liga}</p>
                <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <LogoEquipoExterno src={partido.local?.logo} nombre={partido.local?.nombre} className="h-9 w-9" />
                    <p className="line-clamp-2 text-xs font-black leading-4">{partido.local?.nombre}</p>
                  </div>
                  <div className="text-base font-black">
                    <span>{partido.local?.goles ?? "-"}</span>
                    <span className="mx-1 text-slate-300">-</span>
                    <span>{partido.visitante?.goles ?? "-"}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <LogoEquipoExterno src={partido.visitante?.logo} nombre={partido.visitante?.nombre} className="h-9 w-9" />
                    <p className="line-clamp-2 text-xs font-black leading-4">{partido.visitante?.nombre}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs font-bold text-slate-600">Final · Ver detalles →</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
