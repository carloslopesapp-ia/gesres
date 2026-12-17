import { executar, um } from "@/lib/db";

/** Marca o cliente como "não quer emails" a partir do token do link. Devolve true se encontrou o cliente. */
export async function sairDosEmails(token: string | null | undefined) {
  if (!token || !/^[a-f0-9]{16,64}$/i.test(token)) return false;
  const u = await um<{ id: string }>("SELECT id FROM utilizadores WHERE token_emails = ?", token);
  if (!u) return false;
  await executar("UPDATE utilizadores SET aceita_emails = 0 WHERE id = ?", u.id);
  return true;
}
