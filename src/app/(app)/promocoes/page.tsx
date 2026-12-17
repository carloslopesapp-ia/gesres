import Link from "next/link";
import { utilizadorAtual } from "@/lib/auth";
import { todos } from "@/lib/db";
import { promocoesAtivas } from "@/lib/consultas";
import { CartaoPromocao } from "@/components/app/cartoes";
import { reservarPromocao } from "./acoes";

export const metadata = { title: "Promoções" };

const botao = "block w-full rounded-full py-3 text-center text-sm font-bold transition active:scale-[.98]";

export default async function Promocoes() {
  const [promos, u] = await Promise.all([promocoesAtivas(), utilizadorAtual()]);
  const reservadas = u
    ? new Set((await todos<{ promocao_id: string }>("SELECT promocao_id FROM reservas WHERE utilizador_id = ? AND estado = 'pendente'", u.id)).map((r) => r.promocao_id))
    : new Set<string>();
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Promoções</h1>
      <p className="mt-1 text-zinc-500">Reserva na app e usa no restaurante. Sem pagamentos online.</p>
      <div className="mt-5 space-y-4">
        {promos.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Sem promoções de momento. Volta em breve! 🍱</p>
        ) : (
          promos.map((p) => {
            let acao;
            if (reservadas.has(p.id))
              acao = (
                <Link href="/conta#reservas" className={`${botao} bg-emerald-500 text-white`}>
                  ✓ Reservada · ver o meu código
                </Link>
              );
            else if (u)
              acao = (
                <form action={reservarPromocao}>
                  <input type="hidden" name="promocao_id" value={p.id} />
                  <button className={`${botao} bg-salmao-500 text-white shadow-lg shadow-salmao-500/30`}>Reservar esta promoção</button>
                </form>
              );
            else
              acao = (
                <Link href="/registar" className={`${botao} bg-white text-tinta`}>
                  {p.so_registados ? "🔒 Regista-te para reservar" : "Entra para reservar"}
                </Link>
              );
            return <CartaoPromocao key={p.id} promo={p} acao={acao} />;
          })
        )}
      </div>
    </>
  );
}
