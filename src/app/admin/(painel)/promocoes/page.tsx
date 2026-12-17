import Link from "next/link";
import { todos } from "@/lib/db";
import { euros, type Promocao } from "@/lib/tipos";
import { BotaoLink, Cabecalho, Cartao, Estado, Imagem, Vazio } from "@/components/ui";

export default async function ListaPromocoes() {
  const promos = await todos<Promocao>("SELECT * FROM promocoes ORDER BY criado_em DESC");
  const novo = <BotaoLink href="/admin/promocoes/novo">+ Nova promoção</BotaoLink>;
  return (
    <>
      <Cabecalho titulo="🔥 Promoções" subtitulo="Ofertas que aparecem na app. Podes limitá-las a clientes registados." acao={novo} />
      {promos.length === 0 ? (
        <Vazio texto="Ainda não tens promoções." acao={novo} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {promos.map((p) => (
            <Link key={p.id} href={`/admin/promocoes/${p.id}`}>
              <Cartao className="overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-md">
                <Imagem src={p.imagem_url} alt={p.titulo} className="h-36 w-full" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{p.titulo}</p>
                    <div className="text-right">
                      {p.preco_original && <p className="text-xs text-zinc-400 line-through">{euros(p.preco_original)}</p>}
                      <p className="font-bold text-salmao-600">{euros(p.preco_promocional)}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-500">
                    <Estado ativo={p.ativo} />
                    {p.so_registados ? <span className="rounded-full bg-violet-50 px-2.5 py-0.5 font-semibold text-violet-700">Só registados</span> : null}
                    {(p.data_inicio || p.data_fim) && (
                      <span>
                        {p.data_inicio ?? "…"} → {p.data_fim ?? "…"}
                      </span>
                    )}
                  </div>
                </div>
              </Cartao>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
