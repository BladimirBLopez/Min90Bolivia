"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, CircleDot, Goal, LayoutGrid, Shield, Trophy } from "lucide-react";

const ESTADO = {
  cargando: "Consultando resultados en vivo...",
  vacio: "No hay partidos en vivo en las competiciones disponibles.",
  error: "Los resultados en vivo no están disponibles temporalmente.",
};

const CATEGORIAS = [
  ["Todos", "todos"],
  ["Fútbol", "futbol"],
  ["Baloncesto", "baloncesto"],
  ["Fútbol americano", "americano"],
  ["Béisbol", "beisbol"],
  ["Hockey", "hockey"],
  ["Tenis", "tenis"],
];

const IconoCategoria = ({ tipo, size = 15 }) => {
  const iconos = {
    todos: LayoutGrid,
    futbol: Goal,
    baloncesto: CircleDot,
    americano: Shield,
    beisbol: Trophy,
    hockey: Activity,
    tenis: CircleDot,
  };
  const Icono = iconos[tipo] || LayoutGrid;
  return <Icono size={size} aria-hidden="true" />;
};

const fechaBolivia = (fecha) => {
  const valor = Date.parse(fecha);
  if (!Number.isFinite(valor)) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(valor));
};

const hoyBolivia = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/La_Paz",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

export default function EnVivoPredicciones() {
  const [datos, setDatos] = useState(null);
  const [estado, setEstado] = useState("cargando");
  const [actualizacion, setActualizacion] = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [ligaActiva, setLigaActiva] = useState("Todas");
  const [actualizando, setActualizando] = useState(false);
  const [vista, setVista] = useState("En vivo");
  const consultando = useRef(false);

  useEffect(() => {
    let activo = true;

    async function actualizar() {
      if (consultando.current) return;
      consultando.current = true;
      setActualizando(true);
      try {
        const respuesta = await fetch("/api/en-vivo-todos", { cache: "no-store" });
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        const nuevo = await respuesta.json();
        if (!activo) return;
        setDatos(nuevo);
        setActualizacion(nuevo.actualizacion || new Date().toISOString());
        setEstado(Array.isArray(nuevo.partidos) && nuevo.partidos.length ? "listo" : "vacio");
      } catch {
        if (activo) {
          setEstado((actual) => actual === "cargando" ? "error" : actual);
        }
      } finally {
        consultando.current = false;
        if (activo) setActualizando(false);
      }
    }

    actualizar();
    const reloj = setInterval(() => {
      if (!document.hidden) actualizar();
    }, 30000);
    const alCambiarVisibilidad = () => {
      if (!document.hidden) actualizar();
    };
    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    return () => {
      activo = false;
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    };
  }, []);

  const partidos = useMemo(() => datos?.partidos || [], [datos]);
  const categoriasConEventos = useMemo(
    () =>
      CATEGORIAS.slice(1)
        .map(([categoria]) => categoria)
        .filter((categoria) => {
          return partidos.some((partido) => {
            if (partido.categoria !== categoria) return false;
            if (vista === "En vivo") return partido.fase === "in";
            if (vista === "Próximos") return partido.fase === "pre";
            if (vista === "Resultados") return partido.fase === "post";
            return fechaBolivia(partido.fecha) === hoyBolivia;
          });
        }),
    [partidos, vista]
  );
  const categoriasVisibles = [
    CATEGORIAS[0],
    ...CATEGORIAS.slice(1).filter(([categoria]) =>
      categoriasConEventos.includes(categoria)
    ),
  ];
  useEffect(() => {
    if (
      categoriaActiva !== "Todos" &&
      !categoriasConEventos.includes(categoriaActiva)
    ) {
      setCategoriaActiva("Todos");
      setLigaActiva("Todas");
    }
  }, [categoriasConEventos, categoriaActiva]);

  const ligas = useMemo(() => {
    const disponibles = partidos
      .filter((partido) => categoriaActiva === "Todos" || partido.categoria === categoriaActiva)
      .map((partido) => partido.liga)
      .filter((liga, index, lista) => lista.indexOf(liga) === index);
    return ["Todas", ...disponibles];
  }, [partidos, categoriaActiva]);

  const visibles = partidos.filter((partido) => {
    const coincideCategoria =
      categoriaActiva === "Todos" || partido.categoria === categoriaActiva;
    const coincideLiga =
      ligaActiva === "Todas" || partido.liga === ligaActiva;
    const coincideVista =
      vista === "En vivo" ? partido.fase === "in"
        : vista === "Próximos" ? partido.fase === "pre"
        : vista === "Resultados" ? partido.fase === "post"
        : fechaBolivia(partido.fecha) === hoyBolivia;
    return coincideCategoria && coincideLiga && coincideVista;
  });

  const horaActualizacion = actualizacion
    ? new Intl.DateTimeFormat("es-BO", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/La_Paz",
      }).format(new Date(actualizacion))
    : null;

  const cambiarCategoria = (categoria) => {
    setCategoriaActiva(categoria);
    setLigaActiva("Todas");
  };

  return (
    <section aria-labelledby="titulo-en-vivo" className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-950 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          <h2 id="titulo-en-vivo" className="text-sm font-black uppercase tracking-[0.16em]">
            {vista}
          </h2>
          <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-black">
            {visibles.length}
          </span>
        </div>
        <p className="text-[11px] text-slate-300" aria-live="polite">
          {actualizando
            ? "Actualizando..."
            : horaActualizacion
              ? `Actualizado ${horaActualizacion} · Bolivia`
              : "Consultando actualización"}
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categoriasVisibles.map(([categoria, tipo]) => (
          <button
            key={categoria}
            type="button"
            onClick={() => cambiarCategoria(categoria)}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-bold ${
              categoriaActiva === categoria
                ? "border-red-600 text-red-700"
                : "border-transparent text-slate-600 hover:text-slate-950"
            }`}
          >
            <IconoCategoria tipo={tipo} />
            {categoria}
          </button>
        ))}
      </div>

      <div className="flex gap-1 border-b border-slate-200 bg-white px-3">
        {["En vivo", "Hoy", "Próximos", "Resultados"].map((opcion) => (
          <button
            key={opcion}
            type="button"
            onClick={() => setVista(opcion)}
            className={`border-b-2 px-3 py-2.5 text-xs font-bold ${
              vista === opcion
                ? "border-red-600 text-red-700"
                : "border-transparent text-slate-500"
            }`}
          >
            {opcion}
          </button>
        ))}
      </div>

      {estado !== "listo" ? (
        <p className="px-4 py-8 text-center text-sm text-slate-500">{ESTADO[estado]}</p>
      ) : (
        <div>
          <div className="min-w-0">
            {ligas.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {ligas.map((liga) => (
                  <button
                    key={liga}
                    type="button"
                    onClick={() => setLigaActiva(liga)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                      ligaActiva === liga
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {liga}
                  </button>
                ))}
              </div>
            )}

            {visibles.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500">
                No hay partidos en vivo para este filtro.
              </p>
            ) : (
              <>
                <div className="hidden grid-cols-[82px_minmax(220px,1fr)_80px] items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-slate-500 md:grid">
                  <span>Estado</span>
                  <span>Competición / Partido</span>
                  <span className="text-right">Marcador</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {visibles.map((partido) => (
                    <a
                      key={`${partido.categoria}-${partido.liga}-${partido.id}`}
                      href={`/evento/${encodeURIComponent(partido.deporte)}/${encodeURIComponent(partido.ligaCodigo)}/${encodeURIComponent(partido.id)}`}
                      className="grid gap-3 px-4 py-3 hover:bg-slate-50 sm:grid-cols-[82px_minmax(0,1fr)_80px]"
                    >
                      <div className="text-xs">
                        <p className="font-black text-red-600">
                          {partido.minuto || "EN VIVO"}
                        </p>
                        <p className="mt-1 truncate font-bold text-slate-500">{partido.estado}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-bold text-oro-700">{partido.liga}</p>
                        <p className="mt-1 truncate text-sm font-bold">{partido.local?.nombre}</p>
                        <p className="mt-0.5 truncate text-sm font-bold text-slate-700">{partido.visitante?.nombre}</p>
                      </div>
                      <div className="flex items-center justify-end gap-2 text-xl font-black">
                        <span>{partido.local?.goles ?? "-"}</span>
                        <span className="text-xs text-slate-300">-</span>
                        <span>{partido.visitante?.goles ?? "-"}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>

        </div>
      )}
      <p className="border-t border-slate-200 px-4 py-2 text-[10px] leading-4 text-slate-500">
        Datos obtenidos de ESPN mediante una interfaz pública no oficial.
      </p>
    </section>
  );
}
