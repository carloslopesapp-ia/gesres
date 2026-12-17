import Link from "next/link";
import { um } from "@/lib/db";
import { restaurante } from "@/lib/consultas";
import { confirmarSair } from "./acoes";

export const metadata = { title: "Deixar de receber emails" };

export default async function SairEmails({ searchParams }: { searchParams: Promise<{ t?: string; feito?: string; erro?: string }> }) {
  const { t, feito, erro } = await searchParams;
  const r = await restaurante();
  const valido = t && /^[a-f0-9]{16,64}$/i.test(t) ? await um<{ email: string; aceita_emails: number }>("SELECT email, aceita_emails FROM utilizadores WHERE token_emails = ?", t) : null;

  const caixa = "mx-auto mt-6 max-w-md rounded-3xl bg-white p-6 text-center shadow-sm";

  if (feito || (valido && !valido.aceita_emails))
    return (
      <div className={caixa}>
        <p className="text-5xl">✓</p>
        <h1 className="mt-3 text-2xl font-extrabold">Pronto!</h1>
        <p className="mt-2 text-zinc-600">Não vais receber mais emails do {r.nome}. Os teus pontos continuam guardados.</p>
        <p className="mt-2 text-sm text-zinc-400">Mudaste de ideias? Podes voltar a ativar no teu cartão.</p>
        <Link href="/conta" className="mt-5 inline-block rounded-full bg-salmao-500 px-5 py-3 font-bold text-white">Ver o meu cartão</Link>
      </div>
    );

  if (erro || !valido)
    return (
      <div className={caixa}>
        <p className="text-5xl">🤔</p>
        <h1 className="mt-3 text-2xl font-extrabold">Link inválido</h1>
        <p className="mt-2 text-zinc-600">Não encontrámos este link. Entra na tua conta e desliga os emails no cartão.</p>
        <Link href="/conta" className="mt-5 inline-block rounded-full bg-salmao-500 px-5 py-3 font-bold text-white">Ir para o cartão</Link>
      </div>
    );

  return (
    <div className={caixa}>
      <p className="text-5xl">📭</p>
      <h1 className="mt-3 text-2xl font-extrabold">Deixar de receber emails?</h1>
      <p className="mt-2 text-zinc-600">
        Vais deixar de receber promoções e novidades do {r.nome} em <strong>{valido.email}</strong>. Os teus pontos ficam guardados.
      </p>
      <form action={confirmarSair} className="mt-5">
        <input type="hidden" name="t" value={t} />
        <button className="w-full rounded-full bg-zinc-900 py-3 font-bold text-white">Sim, não quero receber emails</button>
      </form>
      <Link href="/" className="mt-3 inline-block text-sm font-semibold text-salmao-600">Afinal quero continuar a receber</Link>
    </div>
  );
}
