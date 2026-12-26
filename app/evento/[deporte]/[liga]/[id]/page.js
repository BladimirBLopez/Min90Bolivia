import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import LogoEquipoExterno from "@/components/LogoEquipoExterno";

export const revalidate = 30;

const seguro = (valor) => {
  try {
    return decodeURIComponent(valor);
  } catch {
    return valor;
  }
};

async function cargarEvento(deporte, liga, id) {
  const base = `https://site.api.espn.com/apis/site/v2/sports/${deporte}/${liga}`;
  let detalle = null;
  try {
    const respuesta = await fetch(`${base}/summary?event=${encodeURIComponent(id)}`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(12000),
    });
    if (respuesta.ok) detalle = await respuesta.json();
  } catch {
    detalle = null;
  }

  const headerCompetencia = detalle?.header?.competitions?.[0];
  if (headerCompetencia) {
    return {
      evento: {
        id,
        date: detalle.header?.timeValid ? detalle.header?.competitionDate : (headerCompetencia.date || detalle.header?.date),
        status: headerCompetencia.status || detalle.header?.status,
        competitions: [headerCompetencia],
      },
      detalle,
    };
  }

  const marcador = await fetch(`${base}/scoreboard?limit=200`, {
    next: { revalidate: 30 },
    signal: AbortSignal.timeout(12000),
  });
  if (!marcador.ok) return null;
  const datos = await marcador.json();
  const evento = (datos.events || []).find((item) => String(item.id) === String(id));
  if (!evento) return null;
  return { evento, detalle };
}

export async function generateMetadata({ params }) {
  const { deporte, liga } = await params;
  return { title: `Detalle deportivo · ${seguro(liga)} | Min90 Bolivia` };
}

export default async function DetalleEvento({ params }) {
  const parametros = await params;
  const deporte = seguro(parametros.deporte);
  const liga = seguro(parametros.liga);
  const id = seguro(parametros.id);
  if (!/^[a-z0-9.-]+$/i.test(deporte) || !/^[a-z0-9.-]+$/i.test(liga) || !/^[a-z0-9_-]+$/i.test(id)) {
    notFound();
  }

  let cargado = null;
  try {
    cargado = await cargarEvento(deporte, liga, id);
  } catch {
    cargado = null;
  }
  if (!cargado) notFound();

  const { evento, detalle } = cargado;
  const competencia = evento.competitions?.[0];
  const equipos = (competencia?.competitors || []).map((competidor) => ({
    nombre: competidor?.team?.displayName || competidor?.team?.name || "Equipo",
    logo:
      competidor?.team?.logo ||
      competidor?.team?.logos?.find((logo) => /^https?:/.test(logo?.href))?.href ||
      null,
    goles: competidor?.score ?? "-",
  }));
  const fase = evento.status?.type?.state || competencia?.status?.type?.state || "pre";
  const estado = evento.status?.type?.shortDetail || competencia?.status?.type?.shortDetail || "";
  const eventos = detalle?.plays || [];
  const estadisticasEquipos = Array.isArray(detalle?.boxscore?.teams)
    ? detalle.boxscore.teams
    : [];
  const nombresEstadisticas = new Map();
  estadisticasEquipos.forEach((equipo) => {
    (equipo?.statistics || []).forEach((estadistica) => {
      nombresEstadisticas.set(
        estadistica.name,
        estadistica.label || estadistica.name
      );
    });
  });
  const filasEstadisticas = [...nombresEstadisticas.keys()].map((clave) => {
    const local = estadisticasEquipos[0]?.statistics?.find((x) => x.name === clave);
    const visitante = estadisticasEquipos[1]?.statistics?.find((x) => x.name === clave);
    return {
      clave,
      titulo: nombresEstadisticas.get(clave),
      local: local?.displayValue ?? "—",
      visitante: visitante?.displayValue ?? "—",
    };
  }).filter((fila) =>
    fila.local !== "—" || fila.visitante !== "—"
  );
  const fecha = Date.parse(evento.date || "");
  const fechaTexto = Number.isFinite(fecha)
    ? new Intl.DateTimeFormat("es-BO", {
        timeZone: "America/La_Paz",
        weekday: "short",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(fecha))
    : "Fecha por confirmar";
  const sede = competencia?.venue?.fullName || detalle?.gameInfo?.venue?.fullName || "";

  return (
    <main className="min-h-screen bg-slate-100">
      <Navbar />
      <section className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/predicciones-para-hoy" className="text-sm font-bold text-oro-700">
          ← Volver a predicciones
        </Link>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-950 px-5 py-4 text-center text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-oro-300">{liga}</p>
            <p className="mt-1 text-sm text-slate-300">{estado}</p>
            <p className="mt-1 text-xs text-slate-400">{fechaTexto}{sede ? ` · ${sede}` : ""}</p>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <LogoEquipoExterno src={equipos[0]?.logo} nombre={equipos[0]?.nombre} className="h-16 w-16" />
              <p className="font-black">{equipos[0]?.nombre || "Local"}</p>
            </div>
            <div>
              <p className="text-4xl font-black text-slate-950">
                {fase === "pre" ? "VS" : `${equipos[0]?.goles ?? "-"} - ${equipos[1]?.goles ?? "-"}`}
              </p>
              {fase === "in" && <p className="mt-2 text-xs font-bold text-red-600">EN VIVO</p>}
              {fase === "post" && <p className="mt-2 text-xs font-bold text-slate-500">FINAL</p>}
            </div>
            <div className="flex flex-col items-center gap-3">
              <LogoEquipoExterno src={equipos[1]?.logo} nombre={equipos[1]?.nombre} className="h-16 w-16" />
              <p className="font-black">{equipos[1]?.nombre || "Visitante"}</p>
            </div>
          </div>
        </div>

        {filasEstadisticas.length > 0 && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-black">Estadísticas disponibles</h2>
            <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
              <div className="grid grid-cols-[90px_minmax(0,1fr)_90px] items-center gap-2 bg-slate-950 px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-300">
                <span>{equipos[0]?.nombre || "Local"}</span>
                <span>Estadística</span>
                <span>{equipos[1]?.nombre || "Visitante"}</span>
              </div>
              {filasEstadisticas.map((fila) => (
                <div key={fila.clave} className="grid grid-cols-[90px_minmax(0,1fr)_90px] items-center gap-2 border-t border-slate-100 px-3 py-2 text-center text-sm">
                  <b>{fila.local}</b>
                  <span className="text-slate-600">{fila.titulo}</span>
                  <b>{fila.visitante}</b>
                </div>
              ))}
            </div>
          </div>
        )}

        {eventos.length > 0 && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-black">Incidencias disponibles</h2>
            <p className="mt-2 text-sm text-slate-500">
              La fuente puede mostrar estadísticas o cronología según el deporte y el partido.
            </p>
          </div>
        )}

        <p className="mt-4 text-center text-xs text-slate-500">
          Datos obtenidos de ESPN mediante una interfaz pública no oficial.
        </p>
      </section>
    </main>
  );
}
