"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, CircleDot, Goal, LayoutGrid, Menu, WalletCards, X } from "lucide-react";
import { GRUPOS_LIGAS } from "@/lib/navegacionLigas";

const links = [
  ["Inicio", "/"],
  ["Guías", "/guias"],
  ["Recarga ahora", "/recarga-ahora"],
];

function ligaActiva(pathname, href) {
  if (href === "/equipos") {
    return pathname === "/equipos" ||
      pathname.startsWith("/equipo/") ||
      pathname.startsWith("/partido/");
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function enSeccionLigas(pathname) {
  return pathname === "/ligas" ||
    pathname === "/mas-ligas" ||
    GRUPOS_LIGAS.some((grupo) =>
      grupo.ligas.some((liga) => ligaActiva(pathname, liga.href))
    );
}

function EnlacesLigas({ pathname, onSelect }) {
  return (
    <div className="space-y-3">
      {GRUPOS_LIGAS.map((grupo) => (
        <div key={grupo.nombre}>
          <p className="px-2 py-1 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
            {grupo.nombre}
          </p>
          {grupo.ligas.map((liga) => {
            const activa = ligaActiva(pathname, liga.href);
            return (
              <Link
                key={liga.href}
                href={liga.href}
                onClick={onSelect}
                aria-current={activa ? "page" : undefined}
                className={
                  "flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition " +
                  (activa
                    ? "bg-oro-50 font-bold text-oro-700"
                    : "text-slate-800 hover:bg-slate-100")
                }
              >
                <span aria-hidden="true">{liga.icono}</span>
                <span>{liga.breve}</span>
              </Link>
            );
          })}
        </div>
      ))}

      <Link
        href="/ligas"
        onClick={onSelect}
        className="flex items-center justify-between rounded-lg border border-oro-500/40 px-3 py-3 text-sm font-bold text-oro-700 hover:bg-oro-50"
      >
        Ver todas las ligas
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [ligasAbiertas, setLigasAbiertas] = useState(false);

  const close = () => {
    setOpen(false);
    setLigasAbiertas(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8B45A]/40 bg-[#081827]/95 text-white shadow-[0_10px_35px_rgba(4,12,24,.28)] backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => {
            if (!open) setLigasAbiertas(enSeccionLigas(pathname));
            setOpen(!open);
          }}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          aria-controls="menu-movil"
          className="flex h-10 w-10 items-center justify-center justify-self-start rounded-xl border border-[#D8B45A]/50 text-[#D8B45A] active:bg-white/10 lg:hidden"
        >
          {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>

        <Link
          href="/"
          onClick={close}
          className="flex items-center justify-center gap-2 text-xl font-black tracking-tight lg:justify-start lg:text-2xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-min90.png" alt="Min90 Bolivia" width={40} height={40} className="h-10 w-10 object-contain" />
          <span>Min<span className="text-oro-400">90</span></span>
        </Link>

      </div>

      <div className="hidden lg:block">
        <div className="relative mx-auto h-14 max-w-[1180px] border-b border-white/10">
          <Link href="/" onClick={close} className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 text-2xl font-black tracking-tight">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-min90.png" alt="Min90 Bolivia" width={42} height={42} className="h-11 w-11 object-contain" />
            <span>Min<span className="text-oro-400">90</span></span>
          </Link>
          <nav aria-label="Acciones principales" className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-1 text-sm font-bold">
            <Link href="/" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-[#D8B45A]"><LayoutGrid size={16} />Inicio</Link>
            <Link href="/guias" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-[#D8B45A]"><Activity size={16} />Guías</Link>
            <Link href="/recarga-ahora" className="flex items-center gap-1.5 rounded-lg bg-[#D8B45A] px-3 py-2 text-[#081827] shadow-sm"><WalletCards size={16} />Recarga</Link>
          </nav>
        </div>
        <nav aria-label="Deportes" className="mx-auto flex max-w-[1180px] items-center gap-1 overflow-x-auto px-3 py-1.5 text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link href="/predicciones-para-hoy" className="flex shrink-0 items-center gap-1.5 rounded-md bg-[#D8B45A] px-3 py-2 font-black text-[#081827]" aria-current="page">
            <Goal size={16} /> Fútbol
          </Link>
          {["Baloncesto", "Tenis", "Hockey", "Béisbol", "Fútbol americano", "MMA", "Rugby", "Voleibol", "Balonmano", "Críquet"].map((deporte) => (
            <span key={deporte} title="Próximamente" className="shrink-0 cursor-default rounded-md px-3 py-2 text-white/55">
              <span className="inline-flex items-center gap-1.5"><CircleDot size={14} />{deporte}</span>
            </span>
          ))}
        </nav>
      </div>

      {open && (
        <nav
          id="menu-movil"
          aria-label="Menú principal"
          className="max-h-[calc(100dvh-85px)] overflow-y-auto border-t border-oro-500/30 bg-[#321700] px-4 pb-4 pt-2 text-white lg:hidden"
        >
          <Link
            href="/"
            onClick={close}
            className="block border-b border-white/15 py-3 text-base text-white"
          >
            Inicio
          </Link>

          <button
            type="button"
            aria-expanded={ligasAbiertas}
            aria-controls="ligas-menu-movil"
            onClick={() => setLigasAbiertas(!ligasAbiertas)}
            className={
              "flex w-full items-center justify-between border-b border-white/15 py-3 text-left text-base font-bold " +
              (enSeccionLigas(pathname) ? "text-oro-300" : "text-white")
            }
          >
            <span>🏆 Ligas</span>
            <span aria-hidden="true">{ligasAbiertas ? "⌃" : "⌄"}</span>
          </button>

          <div
            id="ligas-menu-movil"
            hidden={!ligasAbiertas}
            className="border-b border-white/15 bg-black/15 px-3 py-3"
          >
            <EnlacesLigas pathname={pathname} onSelect={close} />
          </div>

          {links.slice(1).map(([titulo, href]) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              className={
                "block border-b border-white/15 py-3 text-base last:border-b-0 " +
                (href === "/recarga-ahora"
                    ? "font-bold text-oro-300"
                    : "text-white")
              }
            >
              {titulo}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
