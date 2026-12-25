import Link from "next/link";
import { Suspense } from "react";
import AmistososInicio from "@/components/AmistososInicio";
import Navbar from "@/components/Navbar";
import Calculadora from "@/components/Calculadora";
import Promo from "@/components/Promo";
import Partidos from "@/components/Partidos";
import TablaInicio from "@/components/TablaInicio";
import WhatsAppButton from "@/components/WhatsAppButton";
import { EJEMPLO, historial, faq } from "@/app/data/pronosticos";

export const revalidate = 60;

const pasos = [
  { n: "1", t: "Escríbenos por WhatsApp", d: "Dinos cuánto quieres cargar." },
  { n: "2", t: "Paga por QR", d: "Te mandamos el QR. Pagas y nos envías el comprobante." },
  { n: "3", t: "Recibe tu saldo", d: "Cargamos tu cuenta y te avisamos. Ya puedes jugar." },
];
const porque = [
  EJEMPLO ? "Partidos y estadísticas todos los días" : "Pronósticos todos los días",
  EJEMPLO ? "Tendencias de Bolivia, Brasil y Nations League" : "Historial público de aciertos y fallos",
  "Atención las 24 horas por WhatsApp",
  "Recargas al instante",
];

export default function Home() {
  const acertados = historial.filter((h) => h.estado === "Acertado").length;
  const total = historial.length;
  const pct = total ? Math.round((acertados / total) * 100) + "%" : "—";

  return (
    <main className="min-h-screen bg-crema text-slate-900">
      <Navbar />
      

      <section id="inicio" className="relative overflow-hidden border-b-4 border-oro-500 bg-[#321700] text-white">
        <div className="relative mx-auto grid max-w-6xl items-start gap-4 px-4 py-6 md:grid-cols-[210px_minmax(0,1fr)_240px] sm:px-5">
          <aside className="overflow-hidden rounded-lg border border-white/15 bg-black/15">
            <p className="border-b border-white/15 bg-black/20 px-3 py-2 text-xs font-bold uppercase tracking-wider text-oro-300">
              Competiciones
            </p>
            {[
              ["⚽", "Bolivia"],
              ["🇧🇷", "Brasil"],
              ["🏆", "Nations League"],
            ].map(([icono, nombre]) => (
              <button key={nombre} type="button" className="flex w-full items-center gap-2 border-b border-white/10 px-3 py-2.5 text-left text-sm hover:bg-oro-400/10">
                <span>{icono}</span>
                <span>{nombre}</span>
                <span className="ml-auto text-oro-300">›</span>
              </button>
            ))}
          </aside>
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-oro-400/40 bg-oro-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-oro-300">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Bolivia · Brasil · Nations League
            </div>
            <h1 className="max-w-2xl text-4xl font-black leading-[0.95] sm:text-5xl">
              Fútbol <span className="text-oro-400">Minuto a minuto</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-slate-300">
              {EJEMPLO
                ? "Partidos, estadísticas y tendencias para seguir el fútbol todos los días."
                : "Pronósticos de fútbol con historial público y seguimiento transparente."}
              {" "}Si quieres jugar, recarga tu cuenta Metabet por WhatsApp al instante.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href="#pronosticos" className="inline-flex items-center justify-center rounded-full bg-oro-400 px-6 py-3 font-black text-[#17130a] transition hover:bg-oro-300">
                Ver partidos de hoy
              </a>
              <WhatsAppButton className="!border !border-green-400/70">Recargar ahora</WhatsAppButton>
            </div>
            <p className="mt-4 text-xs text-slate-400">Pago por QR · Atención 24 horas · Recargas al instante</p>
          </div>

          <aside className="overflow-hidden rounded-lg border border-oro-400/50 bg-[#241100] shadow-2xl">
            <div className="border-b border-oro-400/30 bg-oro-400 px-4 py-3 text-[#321700]">
              <p className="text-xs font-black uppercase tracking-[0.18em]">Recarga rápida</p>
              <p className="mt-1 text-xl font-black">Juega con Min90</p>
            </div>
            <div className="p-4">
              <p className="text-sm leading-6 text-slate-300">Metabet por WhatsApp, pago por QR y atención las 24 horas.</p>
              <WhatsAppButton className="!mt-4 !w-full !px-3 !text-sm">Recargar ahora</WhatsAppButton>
            </div>
          </aside>
          {/*
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.07] p-5 shadow-2xl backdrop-blur sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-oro-300">Min90 Live</p>
                <p className="mt-1 text-xl font-black">Cobertura diaria</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-oro-400/50 text-oro-300">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 20h16M6 17l3-5 3 2 4-7 2 3" />
                </svg>
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {[
                ["Bolivia", "División Profesional"],
                ["Brasil", "Principales torneos"],
                ["Europa", "Nations League"],
              ].map(([pais, competencia], index) => (
                <div key={pais} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-oro-400 text-sm font-black text-black">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold">{pais}</p>
                    <p className="truncate text-xs text-slate-400">{competencia}</p>
                  </div>
                  <span className="ml-auto text-oro-300">→</span>
                </div>
              ))}
            </div>
            {!EJEMPLO && (
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-5 text-center">
                <div><p className="text-xl font-black text-green-400">{acertados}</p><p className="text-[11px] text-slate-400">Acertados</p></div>
                <div><p className="text-xl font-black">{total}</p><p className="text-[11px] text-slate-400">Registrados</p></div>
                <div><p className="text-xl font-black text-oro-300">{pct}</p><p className="text-[11px] text-slate-400">Efectividad</p></div>
              </div>
            )}
          </div>
          */}
        </div>

        <div className="relative border-t border-oro-400/30 bg-[#241100]/90">
          <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-oro-400/20 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {["Estadísticas actualizadas", "Historial transparente", "Atención por WhatsApp"].map((item) => (
              <div key={item} className="py-3 text-center text-xs font-semibold text-slate-300 sm:px-4">
                <span className="mr-2 text-oro-300">✓</span>{item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Partidos />

      <Suspense fallback={
        <section className="mx-auto max-w-5xl px-5 py-6 text-sm text-slate-500">
          Cargando amistosos internacionales...
        </section>
      }>
        <AmistososInicio />
      </Suspense>

      <section className="mx-auto max-w-5xl px-5 pb-4">
        <div className="rounded-2xl bg-gradient-to-r from-green-700 to-green-500 p-5 text-center text-white shadow-md">
          <p className="text-lg font-extrabold">¿Quieres jugar un partido?</p>
          <p className="mt-1 text-sm text-green-50">Recarga Metabet por WhatsApp · Pago por QR · Atención 24 horas</p>
          <div className="mt-3"><WhatsAppButton className="!bg-white !text-green-800 hover:!bg-green-50">Recargar ahora</WhatsAppButton></div>
        </div>
      </section>

      <Promo />

      <section id="resultados" className={`mx-auto max-w-5xl px-5 py-10${EJEMPLO ? " hidden" : ""}`}>
        <h2 className="mb-1 text-2xl font-bold titulo-oro">Transparencia total</h2>
        <p className="mb-4 text-sm text-slate-600">Aquí queda registrado cada pronóstico y si acertó o no. Sin borrar los fallos.</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-white text-slate-600">
              <tr><th className="p-3">Fecha</th><th className="p-3">Partido</th><th className="p-3">Pronóstico</th><th className="p-3">Resultado</th><th className="p-3">Estado</th></tr>
            </thead>
            <tbody>
              {(EJEMPLO || historial.length === 0) && (
                <tr><td colSpan={5} className="p-4 text-center text-slate-500">Aún sin registros. Aquí aparecerán los resultados.</td></tr>
              )}
              {(EJEMPLO ? [] : historial).map((h, i) => (
                <tr key={i} className="border-t border-slate-200">
                  <td className="p-3">{h.fecha}</td><td className="p-3">{h.partido}</td><td className="p-3">{h.pick}</td><td className="p-3">{h.resultado}</td>
                  <td className={`p-3 font-semibold ${h.estado === "Acertado" ? "text-green-700" : "text-red-600"}`}>{h.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <TablaInicio />

      <Calculadora />

      <section id="cargar" className="mx-auto max-w-5xl px-5 py-10">
        <h2 className="mb-4 text-2xl font-bold titulo-oro">Cómo cargar</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {pasos.map((s) => (
            <div key={s.n} className="rounded-2xl border border-slate-200 bg-white p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-oro-500 font-bold text-white">{s.n}</span>
              <h3 className="mt-3 font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.d}</p>
            </div>
          ))}
        </div>
        <h2 className="mb-4 mt-10 text-2xl font-bold titulo-oro">Por qué Min90</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {porque.map((x) => (
            <li key={x} className="rounded-xl bg-white p-3 text-sm"><span className="mr-2 text-oro-700">✔</span>{x}</li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-slate-600">¿Primera vez? Nosotros te creamos la cuenta de Metabet. ¿Ya tienes una? Escríbenos tu usuario y el monto.</p>
        <div className="mt-6 text-center">
          <WhatsAppButton>Quiero cargar ahora</WhatsAppButton>
          <Link href="/recarga-ahora" className="mt-4 block text-sm font-semibold text-oro-700 underline">Ver cómo funciona</Link>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-5xl px-5 py-10">
        <h2 className="mb-4 text-2xl font-bold titulo-oro">Preguntas frecuentes</h2>
        <div className="space-y-2">
          {faq.map((f) => (
            <details key={f.q} className="rounded-xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 text-sm text-slate-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="bg-[#14100a] px-5 pb-28 pt-10 text-center text-xs text-slate-400">
        <p>Solo +18. Juega con responsabilidad.</p>
        <p className="mt-1">Las estadísticas y los pronósticos son informativos y no garantizan resultados.</p>
        <p className="mt-3">© Min90 Bolivia</p>
      </footer>


    </main>
  );
}
