import Link from "next/link";
import { definicoesPontos, restaurante } from "@/lib/consultas";
import { euros } from "@/lib/tipos";

export const metadata = { title: "Cartão de pontos" };

// Registo, cartão com QR e convites chegam no passo 3 do plano.
export default async function Conta() {
  const [d, r] = await Promise.all([definicoesPontos(), restaurante()]);
  const passos = [
    { icone: "📝", titulo: "Regista-te", texto: "Cria a tua conta grátis em segundos." },
    { icone: "📱", titulo: "Mostra o teu cartão", texto: `Em cada visita ganhas ${d.pontos_por_euro} ponto(s) por cada 1 € gasto.` },
    { icone: "🎁", titulo: "Desconta", texto: `Com ${d.pontos_para_resgate} pontos tens ${euros(d.valor_resgate_eur)} de desconto.` },
    { icone: "🤝", titulo: "Convida amigos", texto: `Ganhas ${d.pontos_quem_convida} pontos e o teu amigo recebe: ${d.premio_amigo}.` },
  ];
  return (
    <>
      <div className="rounded-[2rem] bg-gradient-to-br from-tinta to-zinc-700 p-6 text-white">
        <p className="text-sm opacity-70">Cartão de fidelização</p>
        <p className="mt-1 text-3xl font-extrabold">⭐ {r.nome} Club</p>
        <p className="mt-6 text-sm opacity-70">Em breve: regista-te para começar a juntar pontos.</p>
      </div>
      <h2 className="mt-8 text-xl font-extrabold">Como funciona</h2>
      <ol className="mt-3 space-y-3">
        {passos.map((p, i) => (
          <li key={p.titulo} className="flex items-start gap-4 rounded-3xl bg-zinc-50 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-sm">{p.icone}</span>
            <div>
              <p className="font-bold">
                {i + 1}. {p.titulo}
              </p>
              <p className="text-sm text-zinc-600">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/menu" className="mt-6 block rounded-full bg-salmao-500 py-3.5 text-center font-bold text-white">
        Ver o menu
      </Link>
    </>
  );
}
