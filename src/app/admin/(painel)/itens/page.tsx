import Link from "next/link";
import { todos } from "@/lib/db";
import { euros, TIPOS, type Item, type TipoItem } from "@/lib/tipos";
import { BotaoLink, Cabecalho, Cartao, Estado, Etiqueta, Imagem, Vazio } from "@/components/ui";

export default async function ListaItens({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const { tipo: t } = await searchParams;
  const tipo = (TIPOS.find((x) => x.valor === t) ?? TIPOS[0]).valor as TipoItem;
  const info = TIPOS.find((x) => x.valor === tipo)!;
  const itens = await todos<Item & { tags: string | null }>(
    `SELECT i.*, (SELECT json_group_array(json_object('nome', t.nome, 'icone', t.icone, 'cor', t.cor))
       FROM itens_tags it JOIN tags t ON t.id = it.tag_id WHERE it.item_id = i.id) AS tags
     FROM itens i WHERE i.tipo = ? ORDER BY i.destaque DESC, i.titulo`,
    tipo
  );
  const novo = <BotaoLink href={`/admin/itens/novo?tipo=${tipo}`}>+ {info.novo}</BotaoLink>;
  return (
    <>
      <Cabecalho titulo={`${info.icone} ${info.plural}`} subtitulo={`${itens.length} no total`} acao={novo} />
      {itens.length === 0 ? (
        <Vazio texto={`Ainda não tens ${info.plural.toLowerCase()}.`} acao={novo} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {itens.map((i) => {
            const tags = JSON.parse(i.tags ?? "[]") as { nome: string; icone: string; cor: string }[];
            return (
              <Link key={i.id} href={`/admin/itens/${i.id}`}>
                <Cartao className="flex gap-4 p-3 transition hover:-translate-y-0.5 hover:shadow-md">
                  <Imagem src={i.imagem_url} alt={i.titulo} className="h-24 w-24 rounded-xl" />
                  <div className="min-w-0 flex-1 py-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold">
                        {i.destaque ? "⭐ " : ""}
                        {i.titulo}
                      </p>
                      <p className="shrink-0 font-bold text-salmao-600">{euros(i.preco)}</p>
                    </div>
                    <p className="line-clamp-1 text-sm text-zinc-500">{i.descricao}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Estado ativo={i.ativo} />
                      {tags.map((t) => (
                        <Etiqueta key={t.nome} cor={t.cor}>
                          {t.icone} {t.nome}
                        </Etiqueta>
                      ))}
                    </div>
                  </div>
                </Cartao>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
