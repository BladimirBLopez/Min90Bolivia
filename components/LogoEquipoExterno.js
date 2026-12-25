"use client";

import { useState } from "react";

export default function LogoEquipoExterno({
  src,
  nombre,
  className = "h-12 w-12",
}) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <span
        aria-label={nombre}
        className={`${className} flex items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-sm font-black text-slate-600`}
      >
        {String(nombre || "?").charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={nombre || ""}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
      className={`${className} object-contain`}
    />
  );
}
