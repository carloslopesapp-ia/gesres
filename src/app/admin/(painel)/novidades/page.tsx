import Link from "next/link";
import { todos } from "@/lib/db";
import type { Novidade } from "@/lib/tipos";
import { BotaoLink, Cabecalho, Cartao, Estado, Imagem, Vazio } from "@/components/ui";

export default async function ListaNovidades() {
  const novidades = await todos<Novidade>("SELECT * FROM novidades ORDER BY publicado_em DESC, criado_em DESC");
  const novo = <BotaoLink href="/admin/novidades/novo">+ Nova novidade</BotaoLink>;
  return (
    <>
      <Cabecalho titulo="✨ Novidades" subtitulo="Notícias e anúncios que aparecem na app." acao={novo} />
      {novidades.length === 0 ? (
        <Vazio texto="Ainda não publicaste novidades." acao={novo} />
      ) : (
        <div className="space-y-3">
          {novidades.map((n) => (
            <Link key={n.id} href={`/admin/novidades/${n.id}`} className="block">
              <Cartao className="flex gap-4 p-3 transition hover:shadow-md">
                <Imagem src={n.imagem_url} alt={n.titulo} className="h-20 w-28 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-400">{n.publicado_em}</p>
                  <p className="font-semibold">{n.titulo}</p>
                  <p className="line-clamp-1 text-sm text-zinc-500">{n.conteudo}</p>
                </div>
                <Estado ativo={n.ativo} />
              </Cartao>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
