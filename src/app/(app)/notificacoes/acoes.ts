"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { utilizadorAtual } from "@/lib/auth";
import { executar, um } from "@/lib/db";

async function exigirCliente() {
  const u = await utilizadorAtual();
  if (!u) redirect("/entrar");
  return u;
}

export async function abrirNotificacao(form: FormData) {
  const u = await exigirCliente();
  const id = String(form.get("id"));
  const n = await um<{ link: string | null }>("SELECT link FROM notificacoes WHERE id = ? AND utilizador_id = ?", id, u.id);
  await executar("UPDATE notificacoes SET lida = 1 WHERE id = ? AND utilizador_id = ?", id, u.id);
  revalidatePath("/", "layout");
  const link = n?.link && n.link.startsWith("/") ? n.link : "/notificacoes";
  redirect(link);
}

export async function marcarLida(form: FormData) {
  const u = await exigirCliente();
  await executar("UPDATE notificacoes SET lida = 1 - lida WHERE id = ? AND utilizador_id = ?", String(form.get("id")), u.id);
  revalidatePath("/", "layout");
}

export async function apagarNotificacao(form: FormData) {
  const u = await exigirCliente();
  await executar("DELETE FROM notificacoes WHERE id = ? AND utilizador_id = ?", String(form.get("id")), u.id);
  revalidatePath("/", "layout");
}

export async function marcarTodasLidas() {
  const u = await exigirCliente();
  await executar("UPDATE notificacoes SET lida = 1 WHERE utilizador_id = ?", u.id);
  revalidatePath("/", "layout");
}

export async function apagarTodas() {
  const u = await exigirCliente();
  await executar("DELETE FROM notificacoes WHERE utilizador_id = ?", u.id);
  revalidatePath("/", "layout");
}
