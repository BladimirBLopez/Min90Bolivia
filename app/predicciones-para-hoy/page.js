import Link from "next/link";
import Navbar from "@/components/Navbar";
import EnVivoPredicciones from "@/components/EnVivoPredicciones";
import { partidos2026, statsEquipo2026, slug2026 } from "@/lib/liga2026";
import { fechaActualBolivia } from "@/lib/fechaPartidos";

export const metadata = {
  title: "Predicciones para hoy | Min90 Bolivia",
  description: "Predicciones y tendencias de partidos organizadas por fecha y competición.",
};

const fmtFecha = (fecha) => {
  const [y, m, d] = String(fecha).split("-").map(Number);
  if (!y || !m || !d) return fecha;
  return new Intl.DateTimeFormat("es-BO", {
    timeZone: "UTC",
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date(Date.UTC(y, m - 1, d)));
};

const pct = (valor) => `${Math.round(valor)}%`;

function tendencia(partido) {
  const local = statsEquipo2026(partido.local.id);
  const visitante = statsEquipo2026(partido.visitante.id);

  const localRaw = local.casa.pj
    ? (local.casa.g / local.casa.pj) * 100
    : 0;
  const empateRaw = local.pj
    ? ((local.e / local.pj) + (visitante.e / visitante.pj)) * 50
    : 0;
  const visitanteRaw = visitante.fuera.pj
    ? (visitante.fuera.g / visitante.fuera.pj) * 100
    : 0;

  const suma = localRaw + empateRaw + visitanteRaw;
  const uno = suma ? (localRaw / suma) * 100 : 33;
  const x = suma ? (empateRaw / suma) * 100 : 34;
  const dos = suma ? (visitanteRaw / suma) * 100 : 33;
  const ambos = local.pj || visitante.pj
    ? ((local.btts || 0) + (visitante.btts || 0)) /
      ((local.pj || 1) + (visitante.pj || 1)) * 100
    : 0;
  const mas25 = local.pj || visitante.pj
    ? ((local.o25 || 0) + (visitante.o25 || 0)) /
      ((local.pj || 1) + (visitante.pj || 1)) * 100
    : 0;

  return { uno, x, dos, ambos, mas25 };
}

function LogoEquipo({ equipo }) {
  return equipo.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={equipo.logo}
      alt=""
      width={28}
      height={28}
      loading="lazy"
      className="h-7 w-7 object-contain"
    />
  ) : (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-500">
      {String(equipo.nombre).charAt(0)}
    </span>
  );
}

export default function PrediccionesParaHoy() {
  const hoy = fechaActualBolivia();
  const partidos = partidos2026
    .filter((partido) =>
      partido.estado !== "FT" &&
      partido.goles.local === null &&
      partido.goles.visitante === null &&
      partido.fecha === hoy
    )
    .sort((a, b) =>
      `${a.fecha} ${a.hora || ""}`.localeCompare(`${b.fecha} ${b.hora || ""}`)
    );

  const grupos = partidos.reduce((acumulado, partido) => {
    const clave = partido.fecha || "Fecha por confirmar";
    (acumulado[clave] ||= []).push(partido);
    return acumulado;
  }, {});

  return (
    <main className="min-h-screen bg-[#f3f5f7] text-slate-900">
      <Navbar />

      <section className="border-b border-[#D8B45A]/30 bg-[#081827] text-white">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-5 px-4 py-8 sm:px-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D8B45A]">
              División Profesional de Bolivia
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-[2.65rem]">
              Predicciones para hoy
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Encuentros y tendencias calculadas con los datos disponibles.
              Los porcentajes son informativos y no garantizan resultados.
            </p>
          </div>
          <div className="flex items-center gap-3 md:pb-1">
            <div className="rounded-lg border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Partidos</p>
              <p className="mt-0.5 text-2xl font-black text-[#D8B45A]">{partidos.length}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Fecha</p>
              <p className="mt-1 text-sm font-bold">{fmtFecha(hoy)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-3 py-6 sm:px-5">
        <div className="grid gap-5 lg:grid-cols-[210px_minmax(0,1fr)]">
          <aside className="hidden self-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:block">
            <p className="border-b border-slate-200 bg-slate-50 px-3 py-3 text-xs font-black uppercase tracking-wide text-[#321700]">
              Mis ligas
            </p>
            <Link href="/ligas" className="flex items-center gap-2 border-b border-slate-200 px-3 py-3 text-sm font-semibold hover:bg-oro-50">
              <span aria-hidden="true">★</span> Bolivia
            </Link>
            <p className="border-b border-slate-200 bg-slate-50 px-3 py-3 text-xs font-black uppercase tracking-wide text-[#321700]">
              Fútbol
            </p>
            <Link href="/predicciones-para-hoy" aria-current="page" className="block border-l-4 border-oro-500 bg-oro-50 px-3 py-3 text-sm font-black text-oro-800">
              Predicciones para hoy
            </Link>
            <Link href="/ligas" className="block border-b border-slate-200 px-3 py-3 text-sm hover:bg-oro-50">
              Ligas
            </Link>
            <Link href="/equipos" className="block border-b border-slate-200 px-3 py-3 text-sm hover:bg-oro-50">
              Equipos
            </Link>
          </aside>

          <div className="min-w-0">
        <EnVivoPredicciones />
        <div className="mb-4 flex items-center gap-2 border-b border-slate-200">
          <span className="border-b-2 border-oro-500 px-3 py-2.5 text-sm font-black text-[#321700]">
            Hoy
          </span>
          <Link href="/ligas" className="px-3 py-2.5 text-sm font-bold text-slate-500 hover:text-oro-700">
            Próximas ligas
          </Link>
          <Link href="/equipos" className="px-3 py-2.5 text-sm font-bold text-slate-500 hover:text-oro-700">
            Equipos
          </Link>
        </div>

        {Object.keys(grupos).length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-black text-[#321700]">Sin partidos para hoy</p>
            <p className="mt-2 text-sm text-slate-500">Consulta las próximas ligas o vuelve más tarde.</p>
            <Link href="/ligas" className="mt-5 inline-flex rounded-lg bg-[#321700] px-4 py-2.5 text-sm font-bold text-oro-300">
              Ver ligas
            </Link>
          </div>
        ) : (
          Object.entries(grupos).map(([fecha, lista]) => (
            <div key={fecha} className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,.05)]">
              <h2 className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black uppercase tracking-wide text-[#321700]">
                <span>{fmtFecha(fecha)}</span>
                <span className="rounded-full bg-[#321700] px-2.5 py-1 text-[10px] text-oro-300">{lista.length} partidos</span>
              </h2>
              <div className="hidden grid-cols-[70px_minmax(260px,1fr)_55px_55px_55px_70px_70px_34px] items-center gap-2 border-b border-slate-200 bg-slate-900 px-3 py-2.5 text-center text-[10px] font-bold uppercase tracking-wider text-slate-300 md:grid">
                <span>Hora</span>
                <span className="text-left">Partido</span>
                <span>Local</span>
                <span>Emp.</span>
                <span>Vis.</span>
                <span>Ambos</span>
                <span>Más 2.5</span>
                <span />
              </div>

              {lista.map((partido) => {
                const indices = tendencia(partido);
                const localSlug = slug2026(partido.local.nombre);
                const visitanteSlug = slug2026(partido.visitante.nombre);
                return (
                  <Link
                    key={partido.id}
                    href={`/partido/${localSlug}-vs-${visitanteSlug}`}
                    className="grid grid-cols-[52px_minmax(0,1fr)_34px] items-center gap-2 border-b border-slate-100 px-3 py-3.5 text-sm last:border-b-0 hover:bg-oro-50/60 md:grid-cols-[70px_minmax(260px,1fr)_55px_55px_55px_70px_70px_34px]"
                  >
                    <span className="text-xs font-bold text-slate-500">
                      {partido.hora || "Por confirmar"}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <LogoEquipo equipo={partido.local} />
                        <span className="truncate font-bold">{partido.local.nombre}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <LogoEquipo equipo={partido.visitante} />
                        <span className="truncate font-bold">{partido.visitante.nombre}</span>
                      </div>
                    </div>
                    <div className="hidden text-center text-xs font-black text-slate-800 md:block">
                      {pct(indices.uno)}
                    </div>
                    <div className="hidden text-center text-xs font-bold text-slate-600 md:block">
                      {pct(indices.x)}
                    </div>
                    <div className="hidden text-center text-xs font-black text-slate-800 md:block">
                      {pct(indices.dos)}
                    </div>
                    <div className="hidden text-center text-xs text-slate-600 md:block">
                      {pct(indices.ambos)}
                    </div>
                    <div className="hidden text-center text-xs text-slate-600 md:block">
                      {pct(indices.mas25)}
                    </div>
                    <span className="text-center text-lg font-bold text-oro-700">›</span>
                    <div className="col-span-3 mt-1 grid grid-cols-5 gap-1 text-center text-[10px] md:hidden">
                      <span className="rounded bg-slate-100 py-1">1 {pct(indices.uno)}</span>
                      <span className="rounded bg-slate-100 py-1">X {pct(indices.x)}</span>
                      <span className="rounded bg-slate-100 py-1">2 {pct(indices.dos)}</span>
                      <span className="rounded bg-slate-100 py-1">BTTS {pct(indices.ambos)}</span>
                      <span className="rounded bg-slate-100 py-1">+2.5 {pct(indices.mas25)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ))
        )}

        <p className="text-center text-xs leading-5 text-slate-500">
          Índices informativos basados en estadísticas disponibles. No representan cuotas ni garantías.
        </p>
          </div>
        </div>
      </section>
    </main>
  );
}
