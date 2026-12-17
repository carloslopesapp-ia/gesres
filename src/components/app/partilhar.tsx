"use client";

import { useState } from "react";

export function Partilhar({ link, texto }: { link: string; texto: string }) {
  const [copiado, setCopiado] = useState(false);
  async function partilhar() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Convite", text: texto, url: link });
        return;
      } catch {
        /* cancelado */
      }
    }
    await navigator.clipboard.writeText(`${texto} ${link}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }
  return (
    <button onClick={partilhar} className="w-full rounded-full bg-tinta py-3 text-sm font-bold text-white transition active:scale-[.98]">
      {copiado ? "✓ Link copiado" : "📤 Partilhar convite"}
    </button>
  );
}
