"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { utilizadorAtual } from "@/lib/auth";
import { executar, novoId, um } from "@/lib/db";

function codigoReserva() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "R-" + [...crypto.getRandomValues(new Uint8Array(5))].map((n) => letras[n % letras.length]).join("");
}

export async function reservarPromocao(form: FormData) {
  const u = await utilizadorAtual();
  if (!u) redirect("/registar");
  const promoId = String(form.get("promocao_id"));
  const promo = await um(
    `SELECT id FROM promocoes WHERE id = ? AND ativo = 1
       AND (data_inicio IS NULL OR data_inicio <= date('now')) AND (data_fim IS NULL OR data_fim >= date('now'))`,
    promoId
  );
  if (!promo) redirect("/promocoes");
  const existente = await um("SELECT id FROM reservas WHERE promocao_id = ? AND utilizador_id = ? AND estado = 'pendente'", promoId, u.id);
  if (!existente) {
    await executar("INSERT INTO reservas (id, promocao_id, utilizador_id, codigo) VALUES (?, ?, ?, ?)", novoId(), promoId, u.id, codigoReserva());
  }
  revalidatePath("/", "layout");
  redirect("/conta?reserva=1#reservas");
}

export async function cancelarReserva(form: FormData) {
  const u = await utilizadorAtual();
  if (!u) redirect("/entrar");
  await executar("UPDATE reservas SET estado = 'cancelada' WHERE id = ? AND utilizador_id = ? AND estado = 'pendente'", String(form.get("id")), u.id);
  revalidatePath("/", "layout");
  redirect("/conta#reservas");
}
