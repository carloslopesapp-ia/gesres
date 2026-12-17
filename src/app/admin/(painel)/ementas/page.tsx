import Link from "next/link";
import { todos } from "@/lib/db";
import { euros, type Ementa } from "@/lib/tipos";
import { BotaoLink, Cabecalho, Cartao, Estado, Imagem, Vazio } from "@/components/ui";

export default async function ListaEmentas() {
  const ementas = await todos<Ementa & { itens: string | null }>(
    `SELECT e.*, (SELECT group_concat(i.titulo, ' · ') FROM ementas_itens ei JOIN itens i ON i.id = ei.item_id
       WHERE ei.ementa_id = e.id ORDER BY ei.ordem) AS itens
     FROM ementas e ORDER BY e.criado_em DESC`
  );
  const novo = <BotaoLink href="/admin/ementas/novo">+ Nova ementa</BotaoLink>;
  return (
    <>
      <Cabecalho titulo="📋 Ementas" subtitulo="Junta pratos, bebidas e sobremesas num menu com preço próprio." acao={novo} />
      {ementas.length === 0 ? (
        <Vazio texto="Ainda não tens ementas." acao={novo} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {ementas.map((e) => (
            <Link key={e.id} href={`/admin/ementas/${e.id}`}>
              <Cartao className="flex gap-4 p-3 transition hover:-translate-y-0.5 hover:shadow-md">
                <Imagem src={e.imagem_url} alt={e.nome} className="h-24 w-24 rounded-xl" />
                <div className="min-w-0 flex-1 py-1">
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold">{e.nome}</p>
                    <p className="font-bold text-salmao-600">{euros(e.preco)}</p>
                  </div>
                  <p className="line-clamp-2 text-sm text-zinc-500">{e.itens ?? "Sem itens"}</p>
                  <div className="mt-2">
                    <Estado ativo={e.ativo} />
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
