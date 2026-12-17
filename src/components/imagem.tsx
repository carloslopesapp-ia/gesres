"use client";

import { useState } from "react";

/** Imagem com recurso visual (🍣) quando não existe ou falha a carregar. */
export function Imagem({ src, alt, className = "" }: { src?: string | null; alt: string; className?: string }) {
  const [falhou, setFalhou] = useState(false);
  if (!src || falhou)
    return (
      <div className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-salmao-100 to-salmao-50 text-2xl ${className}`}>
        🍣
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} onError={() => setFalhou(true)} className={`shrink-0 object-cover ${className}`} loading="lazy" />;
}
