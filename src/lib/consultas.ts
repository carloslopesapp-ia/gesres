import { todos, um } from "./db";
import type { Categoria, DefinicoesPontos, Ementa, Item, Novidade, Promocao, Restaurante, Tag } from "./tipos";

export type ItemComTags = Item & { tags: Tag[] };

const PROMO_ATIVA = `ativo = 1 AND (data_inicio IS NULL OR data_inicio <= date('now')) AND (data_fim IS NULL OR data_fim >= date('now'))`;

export async function restaurante() {
  return (await um<Restaurante>("SELECT * FROM restaurante WHERE id = 1"))!;
}

export async function definicoesPontos() {
  return (await um<DefinicoesPontos>("SELECT * FROM definicoes_pontos WHERE id = 1"))!;
}

export async function categorias() {
  return todos<Categoria>("SELECT * FROM categorias ORDER BY tipo, ordem, nome");
}

export async function tags() {
  return todos<Tag>("SELECT * FROM tags ORDER BY nome");
}

export async function itensVisiveis(): Promise<ItemComTags[]> {
  const linhas = await todos<Item & { tags: string }>(
    `SELECT i.*, (SELECT json_group_array(json_object('id', t.id, 'nome', t.nome, 'icone', t.icone, 'cor', t.cor))
       FROM itens_tags it JOIN tags t ON t.id = it.tag_id WHERE it.item_id = i.id) AS tags
     FROM itens i WHERE i.ativo = 1 ORDER BY i.destaque DESC, i.titulo`
  );
  return linhas.map((l) => ({ ...l, tags: JSON.parse(l.tags ?? "[]") }));
}

export async function ementasVisiveis() {
  const ementas = await todos<Ementa>(
    `SELECT * FROM ementas WHERE ${PROMO_ATIVA} ORDER BY criado_em DESC`
  );
  const ligacoes = await todos<{ ementa_id: string; titulo: string; tipo: string }>(
    `SELECT ei.ementa_id, i.titulo, i.tipo FROM ementas_itens ei JOIN itens i ON i.id = ei.item_id ORDER BY ei.ordem`
  );
  return ementas.map((e) => ({ ...e, itens: ligacoes.filter((l) => l.ementa_id === e.id) }));
}

export async function promocoesAtivas() {
  return todos<Promocao>(`SELECT * FROM promocoes WHERE ${PROMO_ATIVA} ORDER BY data_fim IS NULL, data_fim`);
}

export async function novidadesVisiveis(limite = 50) {
  return todos<Novidade>("SELECT * FROM novidades WHERE ativo = 1 ORDER BY publicado_em DESC, criado_em DESC LIMIT ?", limite);
}

export async function novidade(id: string) {
  return um<Novidade>("SELECT * FROM novidades WHERE id = ? AND ativo = 1", id);
}
