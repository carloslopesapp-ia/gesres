"use client";

import { useState } from "react";

const input = "rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100";

export function FormPublico({ clientes }: { clientes: { id: string; nome: string | null; email: string }[] }) {
  const [tipo, setTipo] = useState("todos");
  const opcoes = [
    ["todos", "👥 Todos"],
    ["cliente", "👤 Um cliente"],
    ["idade", "🎂 Por idade"],
  ];
  return (
    <div>
      <span className="mb-2 block text-sm font-medium text-zinc-700">Para quem</span>
      <div className="flex flex-wrap gap-2">
        {opcoes.map(([v, r]) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" name="publico" value={v} checked={tipo === v} onChange={() => setTipo(v)} className="peer sr-only" />
            <span className="inline-flex rounded-full border-2 border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-500 transition peer-checked:border-tinta peer-checked:bg-tinta peer-checked:text-white">
              {r}
            </span>
          </label>
        ))}
      </div>
      {tipo === "cliente" && (
        <select name="cliente_id" required className={`${input} mt-3 w-full`}>
          <option value="">Escolhe o cliente…</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome ?? "—"} · {c.email}
            </option>
          ))}
        </select>
      )}
      {tipo === "idade" && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          Dos
          <input name="idade_min" type="number" min="0" max="120" placeholder="18" className={`${input} w-24`} />
          aos
          <input name="idade_max" type="number" min="0" max="120" placeholder="30" className={`${input} w-24`} />
          anos
          <span className="w-full text-xs text-zinc-500">Só inclui clientes que indicaram a data de nascimento.</span>
        </div>
      )}
    </div>
  );
}
