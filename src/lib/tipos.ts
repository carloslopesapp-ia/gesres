export type TipoItem = "prato" | "bebida" | "sobremesa";

export const TIPOS: { valor: TipoItem; singular: string; plural: string; icone: string; novo: string }[] = [
  { valor: "prato", singular: "Prato", plural: "Pratos", icone: "🍣", novo: "Novo prato" },
  { valor: "bebida", singular: "Bebida", plural: "Bebidas", icone: "🍵", novo: "Nova bebida" },
  { valor: "sobremesa", singular: "Sobremesa", plural: "Sobremesas", icone: "🍡", novo: "Nova sobremesa" },
];

export type Tag = { id: string; nome: string; icone: string; cor: string };

export type Item = {
  id: string;
  tipo: TipoItem;
  titulo: string;
  descricao: string | null;
  preco: number;
  imagem_url: string | null;
  ativo: number;
  destaque: number;
  categoria_id: string | null;
};

export type Categoria = { id: string; tipo: TipoItem; nome: string; icone: string; ordem: number };

export type Ementa = {
  id: string;
  nome: string;
  descricao: string | null;
  preco: number | null;
  imagem_url: string | null;
  ativo: number;
  data_inicio: string | null;
  data_fim: string | null;
};

export type Promocao = {
  id: string;
  titulo: string;
  descricao: string | null;
  imagem_url: string | null;
  preco_original: number | null;
  preco_promocional: number | null;
  so_registados: number;
  data_inicio: string | null;
  data_fim: string | null;
  ativo: number;
};

export type Novidade = {
  id: string;
  titulo: string;
  conteudo: string | null;
  imagem_url: string | null;
  publicado_em: string;
  ativo: number;
};

export type Restaurante = {
  nome: string;
  slogan: string | null;
  morada: string | null;
  telefone: string | null;
  email: string | null;
  horario: string | null;
  instagram: string | null;
  mapa_url: string | null;
};

export type DefinicoesPontos = {
  pontos_por_euro: number;
  pontos_para_resgate: number;
  valor_resgate_eur: number;
  pontos_quem_convida: number;
  premio_amigo: string;
};

export function euros(valor: number | null | undefined) {
  if (valor === null || valor === undefined) return "—";
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(valor);
}
