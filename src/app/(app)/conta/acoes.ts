"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarSessao, gerarCodigoConvite, hashPassword, terminarSessao, verificarPassword } from "@/lib/auth";
import { db, novoId, um } from "@/lib/db";
import { definicoesPontos } from "@/lib/consultas";

export type EstadoForm = { erro?: string } | undefined;

const texto = (f: FormData, c: string) => {
  const v = String(f.get(c) ?? "").trim();
  return v === "" ? null : v;
};

export async function registarCliente(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const nome = texto(form, "nome");
  const email = texto(form, "email")?.toLowerCase();
  const telefone = texto(form, "telefone");
  const password = String(form.get("password") ?? "");
  const convite = texto(form, "convite")?.toUpperCase();

  if (!nome) return { erro: "Diz-nos o teu nome." };
  if (!email || !email.includes("@")) return { erro: "Indica um email válido." };
  if (password.length < 8) return { erro: "A password precisa de pelo menos 8 caracteres." };
  if (await um("SELECT id FROM utilizadores WHERE email = ?", email)) return { erro: "Já existe uma conta com este email. Entra com ela." };

  const padrinho = convite ? await um<{ id: string }>("SELECT id FROM utilizadores WHERE codigo_convite = ?", convite) : null;
  if (convite && !padrinho) return { erro: "Esse código de convite não existe. Confirma ou deixa em branco." };

  const regras = await definicoesPontos();
  const id = novoId();
  const base = await db();
  const operacoes = [
    base
      .prepare(
        `INSERT INTO utilizadores (id, email, nome, telefone, password_hash, papel, codigo_convite, convidado_por, premio_boas_vindas)
         VALUES (?, ?, ?, ?, ?, 'cliente', ?, ?, ?)`
      )
      .bind(id, email, nome, telefone, await hashPassword(password), gerarCodigoConvite(), padrinho?.id ?? null, padrinho ? regras.premio_amigo : null),
  ];
  if (padrinho && regras.pontos_quem_convida > 0) {
    operacoes.push(
      base.prepare("UPDATE utilizadores SET pontos = pontos + ? WHERE id = ?").bind(regras.pontos_quem_convida, padrinho.id),
      base
        .prepare("INSERT INTO movimentos_pontos (id, utilizador_id, tipo, pontos, descricao) VALUES (?, ?, 'convite', ?, ?)")
        .bind(novoId(), padrinho.id, regras.pontos_quem_convida, `Convite aceite por ${nome}`)
    );
  }
  await base.batch(operacoes);
  await criarSessao(id);
  redirect("/conta?bemvindo=1");
}

export async function entrarCliente(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const email = texto(form, "email")?.toLowerCase();
  const password = String(form.get("password") ?? "");
  const u = await um<{ id: string; password_hash: string }>("SELECT id, password_hash FROM utilizadores WHERE email = ?", email);
  if (!u || !(await verificarPassword(password, u.password_hash))) return { erro: "Email ou password incorretos." };
  await criarSessao(u.id);
  redirect("/conta");
}

export async function sairCliente() {
  await terminarSessao();
  revalidatePath("/", "layout");
  redirect("/");
}
