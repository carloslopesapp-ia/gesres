"use client";

import { useState } from "react";
import { CartaoItem } from "@/components/app/cartoes";
import { Imagem } from "@/components/imagem";
import { euros, TIPOS, type Ementa, type Tag } from "@/lib/tipos";
import type { ItemComTags } from "@/lib/consultas";

type EmentaComItens = Ementa & { itens: { titulo: string; tipo: string }[] };

export function Menu({ itens, tags, ementas }: { itens: ItemComTags[]; tags: Tag[]; ementas: EmentaComItens[] }) {
  const separadores = [...TIPOS.map((t) => ({ valor: t.valor as string, rotulo: `${t.icone} ${t.plural}` })), ...(ementas.length ? [{ valor: "ementas", rotulo: "📋 Ementas" }] : [])];
  const [ativo, setAtivo] = useState(separadores[0].valor);
  const [filtros, setFiltros] = useState<string[]>([]);

  const visiveis = itens.filter((i) => i.tipo === ativo && filtros.every((f) => i.tags.some((t) => t.id === f)));
  const alternar = (id: string) => setFiltros((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Menu</h1>
      <div className="sticky top-[61px] z-10 -mx-5 mt-4 bg-white/90 px-5 pb-3 pt-1 backdrop-blur-lg">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {separadores.map((s) => (
            <button
              key={s.valor}
              onClick={() => setAtivo(s.valor)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                ativo === s.valor ? "bg-tinta text-white" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {s.rotulo}
            </button>
          ))}
        </div>
        {ativo !== "ementas" && tags.length > 0 && (
          <div className="mt-3 flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
            {tags.map((t) => {
              const on = filtros.includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => alternar(t.id)}
                  className="shrink-0 rounded-full border-2 px-3 py-1 text-xs font-semibold transition"
                  style={on ? { borderColor: t.cor, color: t.cor, backgroundColor: `${t.cor}14` } : { borderColor: "#f4f4f5", color: "#71717a" }}
                >
                  {t.icone} {t.nome}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {ativo === "ementas" ? (
        <div className="space-y-4">
          {ementas.map((e) => (
            <article key={e.id} className="overflow-hidden rounded-3xl border border-zinc-100">
              {e.imagem_url && <Imagem src={e.imagem_url} alt={e.nome} className="h-36 w-full" />}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-extrabold">{e.nome}</h3>
                  <span className="text-lg font-extrabold text-salmao-600">{euros(e.preco)}</span>
                </div>
                {e.descricao && <p className="text-sm text-zinc-500">{e.descricao}</p>}
                <ul className="mt-3 space-y-1">
                  {e.itens.map((i) => (
                    <li key={i.titulo} className="flex items-center gap-2 text-sm">
                      <span>{TIPOS.find((t) => t.valor === i.tipo)?.icone}</span>
                      {i.titulo}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      ) : visiveis.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">Nada encontrado com estes filtros 🥢</p>
      ) : (
        <div className="space-y-3">
          {visiveis.map((i) => (
            <CartaoItem key={i.id} item={i} />
          ))}
        </div>
      )}
    </>
  );
}
