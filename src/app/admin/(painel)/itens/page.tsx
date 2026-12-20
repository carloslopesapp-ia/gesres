import Link from "next/link";
import { todos } from "@/lib/db";
import {
  euros,
  TIPOS,
  type Categoria,
  type Item,
  type TipoItem,
} from "@/lib/tipos";
import { SeletorCategoria } from "@/components/admin/seletor-categoria";
import {
  BotaoLink,
  Cabecalho,
  Cartao,
  Estado,
  Etiqueta,
  Imagem,
  Vazio,
} from "@/components/ui";

export default async function ListaItens({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; categoria?: string }>;
}) {
  const { tipo: t, categoria = "" } = await searchParams;
  const tipo = (TIPOS.find((x) => x.valor === t) ?? TIPOS[0]).valor as TipoItem;
  const info = TIPOS.find((x) => x.valor === tipo)!;
  const categorias = await todos<Categoria>(
    "SELECT * FROM categorias WHERE tipo = ? ORDER BY ordem, nome",
    tipo,
  );
  const todosItens = await todos<Item & { tags: string | null }>(
    `SELECT i.*, (SELECT json_group_array(json_object('nome', t.nome, 'icone', t.icone, 'cor', t.cor))
       FROM itens_tags it JOIN tags t ON t.id = it.tag_id WHERE it.item_id = i.id) AS tags
     FROM itens i WHERE i.tipo = ? ORDER BY i.destaque DESC, i.titulo`,
    tipo,
  );
  const contagens: Record<string, number> = {};
  for (const i of todosItens)
    contagens[i.categoria_id ?? ""] =
      (contagens[i.categoria_id ?? ""] ?? 0) + 1;
  const itens =
    categoria === "sem"
      ? todosItens.filter((i) => !i.categoria_id)
      : categoria
        ? todosItens.filter((i) => i.categoria_id === categoria)
        : todosItens;
  const nomeCat = (id: string | null) => categorias.find((c) => c.id === id);
  const novo = (
    <BotaoLink href={`/admin/itens/novo?tipo=${tipo}`}>+ {info.novo}</BotaoLink>
  );
  return (
    <>
      <Cabecalho
        titulo={`${info.icone} ${info.plural}`}
        subtitulo={`${todosItens.length} no total`}
        acao={novo}
      />
      {categorias.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <SeletorCategoria
            tipo={tipo}
            categorias={categorias}
            atual={categoria}
            contagens={contagens}
          />
          {categoria && (
            <span className="text-sm text-zinc-500">
              {itens.length} item(ns)
            </span>
          )}
        </div>
      )}
      {itens.length === 0 ? (
        <Vazio
          texto={`Ainda não tens ${info.plural.toLowerCase()}.`}
          acao={novo}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {itens.map((i) => {
            const tags = JSON.parse(i.tags ?? "[]") as {
              nome: string;
              icone: string;
              cor: string;
            }[];
            return (
              <Link key={i.id} href={`/admin/itens/${i.id}`}>
                <Cartao className="flex gap-4 p-3 transition hover:-translate-y-0.5 hover:shadow-md">
                  <Imagem
                    src={i.imagem_url}
                    alt={i.titulo}
                    className="h-24 w-24 rounded-xl"
                  />
                  <div className="min-w-0 flex-1 py-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold">
                        {i.destaque ? "⭐ " : ""}
                        {i.titulo}
                      </p>
                      <p className="shrink-0 font-bold text-salmao-600">
                        {euros(i.preco)}
                      </p>
                    </div>
                    <p className="line-clamp-1 text-sm text-zinc-500">
                      {i.descricao}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Estado ativo={i.ativo} />
                      {nomeCat(i.categoria_id) && (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                          {nomeCat(i.categoria_id)!.icone}{" "}
                          {nomeCat(i.categoria_id)!.nome}
                        </span>
                      )}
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
