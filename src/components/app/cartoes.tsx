import Link from "next/link";
import { Imagem } from "@/components/imagem";
import { euros, type Novidade, type Promocao } from "@/lib/tipos";
import type { ItemComTags } from "@/lib/consultas";

export function Seccao({ titulo, href, children }: { titulo: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-xl font-extrabold tracking-tight">{titulo}</h2>
        {href && (
          <Link href={href} className="text-sm font-semibold text-salmao-600">
            Ver tudo →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function CartaoItem({ item }: { item: ItemComTags }) {
  return (
    <article className="flex gap-4 rounded-3xl bg-zinc-50 p-3">
      <Imagem src={item.imagem_url} alt={item.titulo} className="h-24 w-24 rounded-2xl" />
      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold leading-tight">{item.titulo}</h3>
          <span className="shrink-0 font-extrabold text-salmao-600">{euros(item.preco)}</span>
        </div>
        {item.descricao && <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{item.descricao}</p>}
        {item.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {item.tags.map((t) => (
              <span key={t.id} title={t.nome} className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: `${t.cor}1a`, color: t.cor }}>
                {t.icone} {t.nome}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function CartaoDestaque({ item }: { item: ItemComTags }) {
  return (
    <article className="w-44 shrink-0 snap-start">
      <div className="relative">
        <Imagem src={item.imagem_url} alt={item.titulo} className="h-44 w-44 rounded-3xl" />
        <span className="absolute bottom-2 right-2 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-salmao-600 shadow">
          {euros(item.preco)}
        </span>
      </div>
      <h3 className="mt-2 line-clamp-1 font-bold">{item.titulo}</h3>
      <p className="line-clamp-1 text-xs text-zinc-500">{item.descricao}</p>
    </article>
  );
}

export function CartaoPromocao({ promo, acao }: { promo: Promocao; acao?: React.ReactNode }) {
  const desconto =
    promo.preco_original && promo.preco_promocional
      ? Math.round((1 - promo.preco_promocional / promo.preco_original) * 100)
      : null;
  return (
    <article className="overflow-hidden rounded-3xl bg-tinta text-white">
      <div className="relative">
        <Imagem src={promo.imagem_url} alt={promo.titulo} className="h-44 w-full opacity-90" />
        {desconto ? (
          <span className="absolute left-3 top-3 rounded-full bg-salmao-500 px-3 py-1 text-sm font-extrabold shadow-lg">-{desconto}%</span>
        ) : null}
        {promo.so_registados ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-tinta">🔒 Exclusivo membros</span>
        ) : null}
      </div>
      <div className="p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold leading-tight">{promo.titulo}</h3>
            {promo.descricao && <p className="mt-1 text-sm text-white/70">{promo.descricao}</p>}
          </div>
          <div className="shrink-0 text-right">
            {promo.preco_original ? <p className="text-xs text-white/50 line-through">{euros(promo.preco_original)}</p> : null}
            <p className="text-xl font-extrabold text-salmao-400">{euros(promo.preco_promocional)}</p>
          </div>
        </div>
        {promo.data_fim && <p className="mt-3 text-xs text-white/50">Válida até {new Date(promo.data_fim).toLocaleDateString("pt-PT")}</p>}
        {acao && <div className="mt-4">{acao}</div>}
      </div>
    </article>
  );
}

export function CartaoNovidade({ novidade }: { novidade: Novidade }) {
  return (
    <Link href={`/novidades/${novidade.id}`} className="group flex gap-4 rounded-3xl bg-zinc-50 p-3 transition hover:bg-zinc-100">
      <Imagem src={novidade.imagem_url} alt={novidade.titulo} className="h-20 w-24 rounded-2xl" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-salmao-600">{new Date(novidade.publicado_em).toLocaleDateString("pt-PT", { day: "numeric", month: "long" })}</p>
        <h3 className="font-bold leading-tight">{novidade.titulo}</h3>
        <p className="mt-0.5 line-clamp-2 text-sm text-zinc-500">{novidade.conteudo}</p>
      </div>
    </Link>
  );
}
