"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  criarSessao,
  exigirAdmin,
  existeAdmin,
  gerarCodigoConvite,
  hashPassword,
  terminarSessao,
  verificarPassword,
} from "@/lib/auth";
import { db, executar, novoId, um } from "@/lib/db";
import { guardarImagem } from "@/lib/imagens";
import type { TipoItem } from "@/lib/tipos";

// ---------- utilitários ----------
const texto = (f: FormData, c: string) => {
  const v = String(f.get(c) ?? "").trim();
  return v === "" ? null : v;
};
const numero = (f: FormData, c: string) => {
  const v = texto(f, c);
  if (v === null) return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const bool = (f: FormData, c: string) => (f.get(c) === "on" ? 1 : 0);

export type EstadoForm = { erro?: string } | undefined;

// ---------- autenticação ----------
export async function entrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const email = texto(form, "email")?.toLowerCase();
  const password = String(form.get("password") ?? "");
  const u = await um<{ id: string; password_hash: string; papel: string }>(
    "SELECT id, password_hash, papel FROM utilizadores WHERE email = ?",
    email
  );
  if (!u || !(await verificarPassword(password, u.password_hash))) return { erro: "Email ou password incorretos." };
  if (u.papel !== "admin") return { erro: "Esta conta não tem acesso ao backoffice." };
  await criarSessao(u.id);
  redirect("/admin");
}

/** Cria a primeira conta de administrador (só funciona enquanto não existir nenhum admin). */
export async function criarPrimeiroAdmin(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  if (await existeAdmin()) return { erro: "Já existe um administrador." };
  const email = texto(form, "email")?.toLowerCase();
  const nome = texto(form, "nome");
  const password = String(form.get("password") ?? "");
  if (!email || !email.includes("@")) return { erro: "Indica um email válido." };
  if (password.length < 8) return { erro: "A password precisa de pelo menos 8 caracteres." };
  const id = novoId();
  await executar(
    "INSERT INTO utilizadores (id, email, nome, password_hash, papel, codigo_convite) VALUES (?, ?, ?, ?, 'admin', ?)",
    id,
    email,
    nome,
    await hashPassword(password),
    gerarCodigoConvite()
  );
  await criarSessao(id);
  redirect("/admin");
}

export async function sair() {
  await terminarSessao();
  redirect("/admin/login");
}

// ---------- pratos, bebidas e sobremesas ----------
export async function guardarItem(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const tipo = texto(form, "tipo") as TipoItem;
  const atual = id ? await um<{ imagem_url: string | null }>("SELECT imagem_url FROM itens WHERE id = ?", id) : null;
  const imagem = await guardarImagem(form, "itens", atual?.imagem_url ?? null);
  const categoria = texto(form, "categoria_id");
  const catOk = categoria ? await um<{ id: string }>("SELECT id FROM categorias WHERE id = ? AND tipo = ?", categoria, tipo) : null;
  const valores = [tipo, texto(form, "titulo"), texto(form, "descricao"), numero(form, "preco") ?? 0, imagem, bool(form, "ativo"), bool(form, "destaque"), catOk?.id ?? null];
  const itemId = id ?? novoId();
  const base = await db();
  const tags = form.getAll("tags").map(String);
  await base.batch([
    id
      ? base.prepare("UPDATE itens SET tipo=?, titulo=?, descricao=?, preco=?, imagem_url=?, ativo=?, destaque=?, categoria_id=? WHERE id=?").bind(...valores, id)
      : base.prepare("INSERT INTO itens (tipo, titulo, descricao, preco, imagem_url, ativo, destaque, categoria_id, id) VALUES (?,?,?,?,?,?,?,?,?)").bind(...valores, itemId),
    base.prepare("DELETE FROM itens_tags WHERE item_id = ?").bind(itemId),
    ...tags.map((t) => base.prepare("INSERT INTO itens_tags (item_id, tag_id) VALUES (?, ?)").bind(itemId, t)),
  ]);
  revalidatePath("/", "layout");
  redirect(`/admin/itens?tipo=${tipo}`);
}

export async function apagarItem(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const tipo = texto(form, "tipo");
  await executar("DELETE FROM itens WHERE id = ?", id);
  revalidatePath("/", "layout");
  redirect(`/admin/itens?tipo=${tipo}`);
}

// ---------- tags ----------
export async function guardarTag(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const v = [texto(form, "nome"), texto(form, "icone") ?? "🏷️", texto(form, "cor") ?? "#64748b"];
  if (id) await executar("UPDATE tags SET nome=?, icone=?, cor=? WHERE id=?", ...v, id);
  else await executar("INSERT INTO tags (nome, icone, cor, id) VALUES (?,?,?,?)", ...v, novoId());
  revalidatePath("/admin/tags");
}

export async function apagarTag(form: FormData) {
  await exigirAdmin();
  await executar("DELETE FROM tags WHERE id = ?", texto(form, "id"));
  revalidatePath("/admin/tags");
}

// ---------- categorias ----------
export async function guardarCategoria(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const tipo = texto(form, "tipo") as TipoItem;
  const v = [texto(form, "nome"), texto(form, "icone") ?? "🍽️", numero(form, "ordem") ?? 0];
  if (id) await executar("UPDATE categorias SET nome=?, icone=?, ordem=? WHERE id=?", ...v, id);
  else await executar("INSERT INTO categorias (nome, icone, ordem, tipo, id) VALUES (?,?,?,?,?)", ...v, tipo, novoId());
  revalidatePath("/", "layout");
}

export async function apagarCategoria(form: FormData) {
  await exigirAdmin();
  await executar("UPDATE itens SET categoria_id = NULL WHERE categoria_id = ?", texto(form, "id"));
  await executar("DELETE FROM categorias WHERE id = ?", texto(form, "id"));
  revalidatePath("/", "layout");
}

// ---------- ementas ----------
export async function guardarEmenta(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const atual = id ? await um<{ imagem_url: string | null }>("SELECT imagem_url FROM ementas WHERE id = ?", id) : null;
  const imagem = await guardarImagem(form, "ementas", atual?.imagem_url ?? null);
  const v = [texto(form, "nome"), texto(form, "descricao"), numero(form, "preco"), imagem, bool(form, "ativo"), texto(form, "data_inicio"), texto(form, "data_fim")];
  const ementaId = id ?? novoId();
  const itens = form.getAll("itens").map(String);
  const base = await db();
  await base.batch([
    id
      ? base.prepare("UPDATE ementas SET nome=?, descricao=?, preco=?, imagem_url=?, ativo=?, data_inicio=?, data_fim=? WHERE id=?").bind(...v, id)
      : base.prepare("INSERT INTO ementas (nome, descricao, preco, imagem_url, ativo, data_inicio, data_fim, id) VALUES (?,?,?,?,?,?,?,?)").bind(...v, ementaId),
    base.prepare("DELETE FROM ementas_itens WHERE ementa_id = ?").bind(ementaId),
    ...itens.map((it, i) => base.prepare("INSERT INTO ementas_itens (ementa_id, item_id, ordem) VALUES (?,?,?)").bind(ementaId, it, i + 1)),
  ]);
  revalidatePath("/", "layout");
  redirect("/admin/ementas");
}

export async function apagarEmenta(form: FormData) {
  await exigirAdmin();
  await executar("DELETE FROM ementas WHERE id = ?", texto(form, "id"));
  revalidatePath("/", "layout");
  redirect("/admin/ementas");
}

// ---------- promoções ----------
export async function guardarPromocao(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const atual = id ? await um<{ imagem_url: string | null }>("SELECT imagem_url FROM promocoes WHERE id = ?", id) : null;
  const imagem = await guardarImagem(form, "promocoes", atual?.imagem_url ?? null);
  const v = [
    texto(form, "titulo"),
    texto(form, "descricao"),
    imagem,
    numero(form, "preco_original"),
    numero(form, "preco_promocional"),
    bool(form, "so_registados"),
    texto(form, "data_inicio"),
    texto(form, "data_fim"),
    bool(form, "ativo"),
  ];
  if (id)
    await executar(
      "UPDATE promocoes SET titulo=?, descricao=?, imagem_url=?, preco_original=?, preco_promocional=?, so_registados=?, data_inicio=?, data_fim=?, ativo=? WHERE id=?",
      ...v,
      id
    );
  else
    await executar(
      "INSERT INTO promocoes (titulo, descricao, imagem_url, preco_original, preco_promocional, so_registados, data_inicio, data_fim, ativo, id) VALUES (?,?,?,?,?,?,?,?,?,?)",
      ...v,
      novoId()
    );
  revalidatePath("/", "layout");
  redirect("/admin/promocoes");
}

export async function apagarPromocao(form: FormData) {
  await exigirAdmin();
  await executar("DELETE FROM promocoes WHERE id = ?", texto(form, "id"));
  revalidatePath("/", "layout");
  redirect("/admin/promocoes");
}

// ---------- novidades ----------
export async function guardarNovidade(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id");
  const atual = id ? await um<{ imagem_url: string | null }>("SELECT imagem_url FROM novidades WHERE id = ?", id) : null;
  const imagem = await guardarImagem(form, "novidades", atual?.imagem_url ?? null);
  const v = [texto(form, "titulo"), texto(form, "conteudo"), imagem, texto(form, "publicado_em") ?? new Date().toISOString().slice(0, 10), bool(form, "ativo")];
  if (id) await executar("UPDATE novidades SET titulo=?, conteudo=?, imagem_url=?, publicado_em=?, ativo=? WHERE id=?", ...v, id);
  else await executar("INSERT INTO novidades (titulo, conteudo, imagem_url, publicado_em, ativo, id) VALUES (?,?,?,?,?,?)", ...v, novoId());
  revalidatePath("/", "layout");
  redirect("/admin/novidades");
}

export async function apagarNovidade(form: FormData) {
  await exigirAdmin();
  await executar("DELETE FROM novidades WHERE id = ?", texto(form, "id"));
  revalidatePath("/", "layout");
  redirect("/admin/novidades");
}

// ---------- restaurante e pontos ----------
export async function guardarRestaurante(form: FormData) {
  await exigirAdmin();
  const campos = ["nome", "slogan", "morada", "telefone", "email", "horario", "instagram", "mapa_url"];
  await executar(
    `UPDATE restaurante SET ${campos.map((c) => `${c}=?`).join(", ")} WHERE id = 1`,
    ...campos.map((c) => (c === "nome" ? texto(form, c) ?? "Restaurante" : texto(form, c)))
  );
  revalidatePath("/", "layout");
  redirect("/admin/restaurante?guardado=1");
}

export async function guardarPontos(form: FormData) {
  await exigirAdmin();
  await executar(
    "UPDATE definicoes_pontos SET pontos_por_euro=?, pontos_para_resgate=?, valor_resgate_eur=?, pontos_quem_convida=?, premio_amigo=? WHERE id = 1",
    numero(form, "pontos_por_euro") ?? 1,
    Math.round(numero(form, "pontos_para_resgate") ?? 100),
    numero(form, "valor_resgate_eur") ?? 5,
    Math.round(numero(form, "pontos_quem_convida") ?? 0),
    texto(form, "premio_amigo") ?? ""
  );
  revalidatePath("/", "layout");
  redirect("/admin/pontos?guardado=1");
}

// ---------- clientes e pontos ----------
async function movimentar(utilizadorId: string, tipo: string, pontos: number, valor: number | null, descricao: string) {
  const base = await db();
  await base.batch([
    base.prepare("UPDATE utilizadores SET pontos = MAX(0, pontos + ?) WHERE id = ?").bind(pontos, utilizadorId),
    base
      .prepare("INSERT INTO movimentos_pontos (id, utilizador_id, tipo, pontos, valor_eur, descricao) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(novoId(), utilizadorId, tipo, pontos, valor, descricao),
  ]);
}

export async function registarCompra(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id")!;
  const valor = numero(form, "valor") ?? 0;
  const regras = (await um<{ pontos_por_euro: number }>("SELECT pontos_por_euro FROM definicoes_pontos WHERE id = 1"))!;
  const pontos = Math.floor(valor * regras.pontos_por_euro);
  if (valor > 0 && pontos > 0) await movimentar(id, "compra", pontos, valor, `Compra de ${valor.toFixed(2).replace(".", ",")} €`);
  redirect(`/admin/clientes/${id}?ok=compra&pontos=${pontos}`);
}

export async function resgatarDesconto(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id")!;
  const regras = (await um<{ pontos_para_resgate: number; valor_resgate_eur: number }>(
    "SELECT pontos_para_resgate, valor_resgate_eur FROM definicoes_pontos WHERE id = 1"
  ))!;
  const cliente = await um<{ pontos: number }>("SELECT pontos FROM utilizadores WHERE id = ?", id);
  if (!cliente || cliente.pontos < regras.pontos_para_resgate) redirect(`/admin/clientes/${id}?erro=pontos`);
  await movimentar(id, "resgate", -regras.pontos_para_resgate, regras.valor_resgate_eur, `Desconto de ${regras.valor_resgate_eur.toFixed(2).replace(".", ",")} €`);
  redirect(`/admin/clientes/${id}?ok=resgate`);
}

export async function ajustarPontos(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id")!;
  const pontos = Math.round(numero(form, "pontos") ?? 0);
  if (pontos !== 0) await movimentar(id, "ajuste", pontos, null, texto(form, "motivo") ?? "Ajuste manual");
  redirect(`/admin/clientes/${id}?ok=ajuste`);
}

export async function marcarPremioUsado(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id")!;
  await executar("UPDATE utilizadores SET premio_usado = 1 WHERE id = ?", id);
  redirect(`/admin/clientes/${id}?ok=premio`);
}

// ---------- reservas de promoções ----------
export async function marcarReservaUsada(form: FormData) {
  await exigirAdmin();
  const id = texto(form, "id")!;
  const voltar = texto(form, "voltar") ?? "/admin/reservas";
  const r = await um<{ utilizador_id: string; titulo: string; preco: number | null; estado: string }>(
    `SELECT r.utilizador_id, r.estado, p.titulo, p.preco_promocional AS preco FROM reservas r JOIN promocoes p ON p.id = r.promocao_id WHERE r.id = ?`,
    id
  );
  if (r && r.estado === "pendente") {
    await executar("UPDATE reservas SET estado = 'usada', usado_em = datetime('now') WHERE id = ?", id);
    const regras = (await um<{ pontos_por_euro: number }>("SELECT pontos_por_euro FROM definicoes_pontos WHERE id = 1"))!;
    const pontos = Math.floor((r.preco ?? 0) * regras.pontos_por_euro);
    if (pontos > 0) await movimentar(r.utilizador_id, "compra", pontos, r.preco, `Promoção: ${r.titulo}`);
  }
  redirect(voltar.includes("?") ? `${voltar}&ok=reserva` : `${voltar}?ok=reserva`);
}

// ---------- marketing ----------
export async function enviarMarketing(form: FormData) {
  await exigirAdmin();
  const { enviarCampanha } = await import("@/lib/marketing");
  const { origem } = await import("@/lib/origem");
  const tipo = texto(form, "publico") ?? "todos";
  const publico =
    tipo === "cliente"
      ? { tipo: "cliente" as const, clienteId: texto(form, "cliente_id") ?? "" }
      : tipo === "idade"
        ? { tipo: "idade" as const, min: numero(form, "idade_min"), max: numero(form, "idade_max") }
        : { tipo: "todos" as const };
  const id = await enviarCampanha({
    titulo: texto(form, "titulo") ?? "",
    mensagem: texto(form, "mensagem") ?? "",
    link: texto(form, "link"),
    publico,
    app: form.get("canal_app") === "on",
    push: form.get("canal_push") === "on",
    email: form.get("canal_email") === "on",
    base: await origem(),
  });
  redirect(`/admin/marketing?enviada=${id}`);
}

export async function apagarCampanhas(form: FormData) {
  await exigirAdmin();
  const ids = form.getAll("ids").map(String).filter(Boolean).slice(0, 100);
  if (ids.length === 0) redirect("/admin/marketing");
  const marcas = ids.map(() => "?").join(",");
  const base = await db();
  const ops = [];
  if (form.get("do_sino") === "on") ops.push(base.prepare(`DELETE FROM notificacoes WHERE campanha_id IN (${marcas})`).bind(...ids));
  ops.push(base.prepare(`DELETE FROM campanhas WHERE id IN (${marcas})`).bind(...ids));
  await base.batch(ops);
  redirect(`/admin/marketing?apagadas=${ids.length}`);
}
