import Link from "next/link";
import Navbar from "@/components/Navbar";
import EnVivoPredicciones from "@/components/EnVivoPredicciones";
import DestacadosPredicciones from "@/components/DestacadosPredicciones";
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

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1180px] px-4 py-4 sm:px-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-oro-700">
                División Profesional de Bolivia
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                Predicciones para hoy
              </h1>
            </div>
            <p className="hidden max-w-xl text-right text-xs leading-5 text-slate-500 sm:block">
              Tendencias informativas basadas en datos disponibles. No representan cuotas ni garantías.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-3 py-6 sm:px-5">
        <div className="min-w-0">
          <DestacadosPredicciones />
          <EnVivoPredicciones />

        {Object.keys(grupos).length > 0 && (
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

        {Object.keys(grupos).length > 0 && (
          <p className="text-center text-xs leading-5 text-slate-500">
            Índices informativos basados en estadísticas disponibles. No representan cuotas ni garantías.
          </p>
        )}
        </div>
      </section>
    </main>
  );
}
