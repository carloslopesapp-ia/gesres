import Link from "next/link";
import { todos } from "@/lib/db";
import { Cabecalho, Cartao, Vazio } from "@/components/ui";

type Cliente = { id: string; nome: string | null; email: string; telefone: string | null; pontos: number; codigo_convite: string; criado_em: string; convidados: number };

export default async function Clientes({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const termo = `%${(q ?? "").trim()}%`;
  const clientes = await todos<Cliente>(
    `SELECT u.*, (SELECT COUNT(*) FROM utilizadores c WHERE c.convidado_por = u.id) AS convidados
     FROM utilizadores u WHERE u.papel = 'cliente'
       AND (u.nome LIKE ?1 OR u.email LIKE ?1 OR u.telefone LIKE ?1 OR u.codigo_convite LIKE ?1)
     ORDER BY u.criado_em DESC LIMIT 100`,
    termo
  );
  return (
    <>
      <Cabecalho titulo="👥 Clientes" subtitulo="Pesquisa pelo nome, email, telemóvel ou código do cartão. Também podes ler o QR do cliente com a câmara do telemóvel." />
      <form className="mb-5">
        <input
          name="q"
          defaultValue={q}
          placeholder="🔍 Pesquisar cliente…"
          className="w-full rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100"
        />
      </form>
      {clientes.length === 0 ? (
        <Vazio texto={q ? "Nenhum cliente encontrado." : "Ainda não há clientes registados na app."} />
      ) : (
        <Cartao className="divide-y divide-zinc-100 p-0">
          {clientes.map((c) => (
            <Link key={c.id} href={`/admin/clientes/${c.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-zinc-50">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-salmao-50 font-bold text-salmao-700">
                {(c.nome ?? c.email).charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.nome ?? "—"}</p>
                <p className="truncate text-xs text-zinc-500">
                  {c.email} {c.telefone && `· ${c.telefone}`}
                </p>
              </div>
              <span className="hidden rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-xs sm:inline">{c.codigo_convite}</span>
              {c.convidados > 0 && <span className="hidden text-xs text-zinc-500 sm:inline">🤝 {c.convidados}</span>}
              <span className="w-20 text-right font-bold text-salmao-600">{c.pontos} pts</span>
            </Link>
          ))}
        </Cartao>
      )}
    </>
  );
}
