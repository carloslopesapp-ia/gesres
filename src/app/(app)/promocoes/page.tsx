import { promocoesAtivas } from "@/lib/consultas";
import { CartaoPromocao } from "@/components/app/cartoes";

export const metadata = { title: "Promoções" };

export default async function Promocoes() {
  const promos = await promocoesAtivas();
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Promoções</h1>
      <p className="mt-1 text-zinc-500">As ofertas desta semana. As exclusivas são para membros registados.</p>
      <div className="mt-5 space-y-4">
        {promos.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Sem promoções de momento. Volta em breve! 🍱</p>
        ) : (
          promos.map((p) => <CartaoPromocao key={p.id} promo={p} />)
        )}
      </div>
    </>
  );
}
