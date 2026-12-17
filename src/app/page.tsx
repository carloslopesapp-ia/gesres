import Link from "next/link";
import { um } from "@/lib/db";
import type { Restaurante } from "@/lib/tipos";

// Página provisória: a app pública completa chega no passo 2 do plano.
export const dynamic = "force-dynamic";

export default async function Inicio() {
  const r = await um<Restaurante>("SELECT * FROM restaurante WHERE id = 1");
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-salmao-500 to-salmao-400 p-8 text-center text-white">
      <span className="text-6xl">🍣</span>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{r?.nome ?? "Sushi"}</h1>
      {r?.slogan && <p className="mt-2 text-lg opacity-90">{r.slogan}</p>}
      <p className="mt-8 rounded-full bg-white/15 px-4 py-2 text-sm backdrop-blur">A app está a ser preparada. Volta em breve!</p>
      <Link href="/admin" className="mt-6 text-sm font-semibold underline-offset-4 opacity-80 hover:underline">
        Entrar no backoffice →
      </Link>
    </main>
  );
}
