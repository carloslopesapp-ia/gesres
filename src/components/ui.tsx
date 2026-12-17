import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Imagem } from "./imagem";

export { Imagem };

export function Cabecalho({ titulo, subtitulo, acao }: { titulo: string; subtitulo?: string; acao?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-sm text-zinc-500">{subtitulo}</p>}
      </div>
      {acao}
    </div>
  );
}

export function Cartao({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}

const estiloBotao = {
  primario: "bg-salmao-500 text-white hover:bg-salmao-600 shadow-sm shadow-salmao-500/30",
  secundario: "bg-white text-tinta border border-zinc-200 hover:bg-zinc-50",
  perigo: "bg-white text-red-600 border border-red-200 hover:bg-red-50",
};

type Variante = keyof typeof estiloBotao;

export function Botao({ variante = "primario", className = "", ...props }: ComponentProps<"button"> & { variante?: Variante }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[.98] disabled:opacity-50 ${estiloBotao[variante]} ${className}`}
      {...props}
    />
  );
}

export function BotaoLink({ variante = "primario", className = "", ...props }: ComponentProps<typeof Link> & { variante?: Variante }) {
  return (
    <Link
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[.98] ${estiloBotao[variante]} ${className}`}
      {...props}
    />
  );
}

const estiloInput =
  "w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100";

export function Campo({ rotulo, ajuda, ...props }: ComponentProps<"input"> & { rotulo: string; ajuda?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-zinc-700">{rotulo}</span>
      <input className={estiloInput} {...props} />
      {ajuda && <span className="mt-1 block text-xs text-zinc-500">{ajuda}</span>}
    </label>
  );
}

export function AreaTexto({ rotulo, ...props }: ComponentProps<"textarea"> & { rotulo: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-zinc-700">{rotulo}</span>
      <textarea rows={3} className={estiloInput} {...props} />
    </label>
  );
}

export function Interruptor({ rotulo, ...props }: ComponentProps<"input"> & { rotulo: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-zinc-700">
      <input type="checkbox" className="peer sr-only" {...props} />
      <span className="relative h-6 w-11 rounded-full bg-zinc-200 transition peer-checked:bg-salmao-500 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
      {rotulo}
    </label>
  );
}

export function CampoImagem({ atual }: { atual?: string | null }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-zinc-700">Imagem</span>
      <div className="flex items-center gap-4">
        <Imagem src={atual} alt="" className="h-20 w-20 rounded-xl" />
        <div className="space-y-2">
          <input
            type="file"
            name="imagem"
            accept="image/*"
            className="block text-sm text-zinc-600 file:mr-3 file:rounded-full file:border-0 file:bg-salmao-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-salmao-700 hover:file:bg-salmao-100"
          />
          {atual && (
            <label className="flex items-center gap-2 text-xs text-zinc-500">
              <input type="checkbox" name="remover_imagem" /> Remover imagem atual
            </label>
          )}
        </div>
      </div>
    </div>
  );
}


export function Etiqueta({ children, cor = "#64748b" }: { children: ReactNode; cor?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${cor}1a`, color: cor }}
    >
      {children}
    </span>
  );
}

export function Estado({ ativo }: { ativo: number | boolean }) {
  return ativo ? (
    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Ativo</span>
  ) : (
    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-500">Oculto</span>
  );
}

export function Vazio({ texto, acao }: { texto: string; acao?: ReactNode }) {
  return (
    <Cartao className="flex flex-col items-center gap-4 py-12 text-center">
      <span className="text-4xl">🥢</span>
      <p className="text-zinc-500">{texto}</p>
      {acao}
    </Cartao>
  );
}

export function BarraAcoes({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-5">{children}</div>;
}
