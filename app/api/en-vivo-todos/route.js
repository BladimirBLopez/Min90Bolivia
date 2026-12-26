import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CATEGORIAS = [
  { categoria: "Fútbol", deporte: "soccer", liga: "eng.1", nombre: "Premier League" },
  { categoria: "Fútbol", deporte: "soccer", liga: "esp.1", nombre: "LaLiga" },
  { categoria: "Fútbol", deporte: "soccer", liga: "ita.1", nombre: "Serie A" },
  { categoria: "Fútbol", deporte: "soccer", liga: "ger.1", nombre: "Bundesliga" },
  { categoria: "Fútbol", deporte: "soccer", liga: "fra.1", nombre: "Ligue 1" },
  { categoria: "Fútbol", deporte: "soccer", liga: "usa.1", nombre: "MLS" },
  { categoria: "Fútbol", deporte: "soccer", liga: "bra.1", nombre: "Brasileirão" },
  { categoria: "Fútbol", deporte: "soccer", liga: "mex.1", nombre: "Liga MX" },
  { categoria: "Fútbol", deporte: "soccer", liga: "arg.1", nombre: "Liga Profesional Argentina" },
  { categoria: "Fútbol", deporte: "soccer", liga: "por.1", nombre: "Primeira Liga" },
  { categoria: "Fútbol", deporte: "soccer", liga: "ned.1", nombre: "Eredivisie" },
  { categoria: "Fútbol", deporte: "soccer", liga: "conmebol.libertadores", nombre: "Copa Libertadores" },
  { categoria: "Fútbol", deporte: "soccer", liga: "conmebol.sudamericana", nombre: "Copa Sudamericana" },
  { categoria: "Fútbol", deporte: "soccer", liga: "uefa.champions", nombre: "UEFA Champions League" },
  { categoria: "Fútbol", deporte: "soccer", liga: "fifa.friendly", nombre: "Amistosos internacionales" },
  { categoria: "Baloncesto", deporte: "basketball", liga: "nba", nombre: "NBA" },
  { categoria: "Baloncesto", deporte: "basketball", liga: "wnba", nombre: "WNBA" },
  { categoria: "Baloncesto", deporte: "basketball", liga: "mens-college-basketball", nombre: "NCAA masculino" },
  { categoria: "Fútbol americano", deporte: "football", liga: "nfl", nombre: "NFL" },
  { categoria: "Fútbol americano", deporte: "football", liga: "college-football", nombre: "NCAA fútbol americano" },
  { categoria: "Fútbol americano", deporte: "football", liga: "cfl", nombre: "CFL" },
  { categoria: "Béisbol", deporte: "baseball", liga: "mlb", nombre: "MLB" },
  { categoria: "Béisbol", deporte: "baseball", liga: "college-baseball", nombre: "NCAA béisbol" },
  { categoria: "Hockey", deporte: "hockey", liga: "nhl", nombre: "NHL" },
  { categoria: "Tenis", deporte: "tennis", liga: "atp", nombre: "ATP" },
  { categoria: "Tenis", deporte: "tennis", liga: "wta", nombre: "WTA" },
  { categoria: "MMA", deporte: "mma", liga: "ufc", nombre: "UFC" },
  { categoria: "Golf", deporte: "golf", liga: "pga", nombre: "PGA Tour" },
];

const numeroMarcador = (valor) => {
  const candidato =
    typeof valor === "object" && valor !== null
      ? valor.value ?? valor.displayValue
      : valor;
  if (candidato === null || candidato === undefined || candidato === "") return null;
  const numero = Number(candidato);
  return Number.isFinite(numero) ? numero : null;
};

function normalizarEvento(evento, config) {
  const competencia = evento?.competitions?.[0];
  const competidores = competencia?.competitors || [];
  if (!evento?.id || competidores.length < 2) return null;

  const fase =
    evento.status?.type?.state ||
    competencia?.status?.type?.state ||
    "pre";
  const equipos = competidores
    .slice(0, 2)
    .map((competidor) => ({
      nombre:
        competidor?.team?.displayName ||
        competidor?.team?.shortDisplayName ||
        competidor?.team?.name ||
        "Equipo por confirmar",
      logo:
        competidor?.team?.logo ||
        competidor?.team?.logos?.find((logo) => /^https?:/.test(logo?.href))?.href ||
        null,
      goles: numeroMarcador(competidor?.score),
    }));

  return {
    id: String(evento.id),
    categoria: config.categoria,
    liga: config.nombre,
    deporte: config.deporte,
    ligaCodigo: config.liga,
    fase,
    fecha: evento.date || competencia?.date || "",
    minuto:
      evento.status?.displayClock ||
      competencia?.status?.displayClock ||
      evento.status?.type?.shortDetail ||
      competencia?.status?.type?.shortDetail ||
      "",
    estado:
      evento.status?.type?.shortDetail ||
      competencia?.status?.type?.shortDetail ||
      "En vivo",
    local: equipos[0],
    visitante: equipos[1],
  };
}

async function consultar(config) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/${config.deporte}/${config.liga}/scoreboard?limit=200`;
  const respuesta = await fetch(url, {
    next: { revalidate: 30 },
    signal: AbortSignal.timeout(12000),
  });
  if (!respuesta.ok) throw new Error(`ESPN HTTP ${respuesta.status}`);
  const datos = await respuesta.json();
  return (datos.events || [])
    .map((evento) => normalizarEvento(evento, config))
    .filter(Boolean)
    .slice(0, 200);
}

export async function GET() {
  const resultados = await Promise.allSettled(CATEGORIAS.map(consultar));
  const partidos = [];
  const fallidas = [];

  resultados.forEach((resultado, indice) => {
    if (resultado.status === "fulfilled") {
      partidos.push(...resultado.value);
    } else {
      fallidas.push(CATEGORIAS[indice].nombre);
    }
  });

  const vistos = new Set();
  const partidosUnicos = partidos.filter((partido) => {
    const clave = `${partido.categoria}-${partido.liga}-${partido.id}`;
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });

  return NextResponse.json(
    {
      actualizacion: new Date().toISOString(),
      categoriasConsultadas: CATEGORIAS.map((item) => item.categoria),
      fallidas,
      partidos: partidosUnicos,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Content-Type": "application/json; charset=utf-8",
      },
    }
  );
}
