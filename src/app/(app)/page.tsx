import Link from "next/link";
import { definicoesPontos, itensVisiveis, novidadesVisiveis, promocoesAtivas, restaurante } from "@/lib/consultas";
import { euros } from "@/lib/tipos";
import { CartaoDestaque, CartaoNovidade, CartaoPromocao, Seccao } from "@/components/app/cartoes";

export default async function Inicio() {
  const [r, itens, promos, novidades, pontos] = await Promise.all([
    restaurante(),
    itensVisiveis(),
    promocoesAtivas(),
    novidadesVisiveis(3),
    definicoesPontos(),
  ]);
  const destaques = itens.filter((i) => i.destaque);
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-salmao-500 via-salmao-400 to-orange-300 p-6 text-white">
        <span className="absolute -right-6 -top-6 text-[9rem] opacity-20">🍣</span>
        <p className="text-sm font-semibold opacity-90">Olá! 👋</p>
        <h1 className="mt-1 max-w-[15rem] text-3xl font-extrabold leading-tight tracking-tight">{r.slogan ?? r.nome}</h1>
        <div className="mt-5 flex gap-2">
          <Link href="/menu" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-salmao-600 shadow-lg">
            Ver menu
          </Link>
          {r.telefone && (
            <a href={`tel:${r.telefone.replace(/\s/g, "")}`} className="rounded-full bg-white/20 px-5 py-2.5 text-sm font-bold backdrop-blur">
              📞 Reservar
            </a>
          )}
        </div>
      </section>

      <Link href="/conta" className="mt-4 flex items-center gap-4 rounded-3xl border-2 border-dashed border-salmao-200 bg-salmao-50 p-4">
        <span className="text-3xl">⭐</span>
        <div className="flex-1">
          <p className="font-bold">Junta pontos a cada visita</p>
          <p className="text-sm text-zinc-600">
            {pontos.pontos_para_resgate} pontos = {euros(pontos.valor_resgate_eur)} de desconto. Convida amigos e ganha {pontos.pontos_quem_convida} pontos.
          </p>
        </div>
        <span className="text-salmao-600">→</span>
      </Link>

      {destaques.length > 0 && (
        <Seccao titulo="Os favoritos 🔥" href="/menu">
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
            {destaques.map((i) => (
              <CartaoDestaque key={i.id} item={i} />
            ))}
          </div>
        </Seccao>
      )}

      {promos.length > 0 && (
        <Seccao titulo="Promoções" href="/promocoes">
          <CartaoPromocao promo={promos[0]} />
        </Seccao>
      )}

      {novidades.length > 0 && (
        <Seccao titulo="Novidades" href="/novidades">
          <div className="space-y-3">
            {novidades.map((n) => (
              <CartaoNovidade key={n.id} novidade={n} />
            ))}
          </div>
        </Seccao>
      )}
    </>
  );
}
