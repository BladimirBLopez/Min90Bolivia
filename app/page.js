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
        <div className="absolute right-[-8rem] top-[-10rem] h-80 w-80 rounded-full border-[70px] border-oro-400/10" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_.88fr]">
            <div>
              <p className="mb-4 inline-flex rounded-full border border-oro-300/40 bg-oro-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-oro-300">
                Atención personalizada por WhatsApp
              </p>
              <h1 className="max-w-3xl text-5xl font-black leading-[0.92] sm:text-6xl">
                Todo Min90, <span className="text-oro-400">en un solo lugar.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-200">
                Crea tu cuenta, recarga saldo y consulta el estado de retiros con atención directa.
                También encuentra partidos, estadísticas y categorías deportivas.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton className="!rounded-lg !px-7">Crear cuenta por WhatsApp</WhatsAppButton>
                <a href="#categorias" className="inline-flex items-center justify-center rounded-lg border border-oro-300/60 px-7 py-3 font-black text-oro-300 hover:bg-white/10">
                  Ver categorías
                </a>
              </div>
              <p className="mt-4 text-xs text-slate-300">Solo +18 · Juego responsable · Atención directa</p>
            </div>

            <div className="overflow-hidden rounded-xl border border-oro-300/30 bg-[#241100] shadow-2xl">
              <div className="bg-oro-400 px-5 py-4 text-[#321700]">
                <p className="text-xs font-black uppercase tracking-[0.18em]">Atención Min90</p>
                <p className="mt-1 text-2xl font-black">¿Qué necesitas hoy?</p>
              </div>
              <div className="grid grid-cols-2 gap-px bg-white/10">
                {["Crear cuenta", "Recargar saldo", "Consultar retiro", "Ver promociones"].map((item) => (
                  <WhatsAppButton key={item} className="!rounded-none !bg-transparent !px-3 !py-5 !text-sm hover:!bg-white/10">
                    {item}
                  </WhatsAppButton>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="categorias" className="mx-auto max-w-6xl px-4 py-10 sm:px-5">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-oro-700">Explora Min90</p>
          <h2 className="mt-1 text-3xl font-black text-[#321700]">Categorías principales</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Fútbol", "Partidos, ligas y estadísticas", "/predicciones-para-hoy"],
            ["Básquet", "Cobertura deportiva disponible", "/mas-ligas"],
            ["Casino", "Información y atención personalizada", "/recarga-ahora"],
            ["Apuestas en vivo", "Consulta mercados y eventos", "/pronosticos-hoy"],
          ].map(([titulo, descripcion, href]) => (
            <Link key={titulo} href={href} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-oro-500 hover:shadow-lg">
              <p className="text-xl font-black text-[#321700] group-hover:text-oro-700">{titulo}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{descripcion}</p>
              <span className="mt-4 block font-bold text-oro-700">Ver más →</span>
            </Link>
          ))}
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
