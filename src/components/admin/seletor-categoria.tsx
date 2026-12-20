"use client";

import { useRouter } from "next/navigation";
import type { Categoria } from "@/lib/tipos";

/** Combo para filtrar a lista do backoffice por categoria. */
export function SeletorCategoria({ tipo, categorias, atual, contagens }: { tipo: string; categorias: Categoria[]; atual: string; contagens: Record<string, number> }) {
  const router = useRouter();
  return (
    <select
      aria-label="Filtrar por categoria"
      value={atual}
      onChange={(e) => router.push(`/admin/itens?tipo=${tipo}${e.target.value ? `&categoria=${e.target.value}` : ""}`)}
      className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100"
    >
      <option value="">Todas as categorias</option>
      {categorias.map((c) => (
        <option key={c.id} value={c.id}>
          {c.icone} {c.nome} ({contagens[c.id] ?? 0})
        </option>
      ))}
      {(contagens[""] ?? 0) > 0 && <option value="sem">— Sem categoria ({contagens[""]})</option>}
    </select>
  );
}
