"use server";

import { redirect } from "next/navigation";
import { sairDosEmails } from "@/lib/emails-pref";

export async function confirmarSair(form: FormData) {
  const t = String(form.get("t") ?? "");
  const ok = await sairDosEmails(t);
  redirect(ok ? "/emails/sair?feito=1" : "/emails/sair?erro=1");
}
