import Link from "next/link";
import { notFound } from "next/navigation";
import { ajustarPontos, marcarPremioUsado, marcarReservaUsada, registarCompra, resgatarDesconto } from "@/app/admin/acoes";
import { todos, um } from "@/lib/db";
import { euros, type DefinicoesPontos } from "@/lib/tipos";
import { Botao, Cartao } from "@/components/ui";

type Cliente = {
  id: string;
  nome: string | null;
  email: string;
  telefone: string | null;
  pontos: number;
  codigo_convite: string;
  premio_boas_vindas: string | null;
  premio_usado: number;
  criado_em: string;
  padrinho: string | null;
  aceita_emails: number;
};
type Movimento = { id: string; tipo: string; pontos: number; descricao: string | null; criado_em: string };

const MENSAGENS: Record<string, string> = {
  compra: "✓ Pontos adicionados",
  resgate: "✓ Desconto aplicado. Desconta o valor na conta do cliente.",
  ajuste: "✓ Pontos ajustados",
  premio: "✓ Prémio de boas-vindas entregue",
  reserva: "✓ Reserva usada e pontos somados",
};

const input = "w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100";

export default async function FichaCliente({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string; pontos?: string }> }) {
  const { id } = await params;
  const { ok, erro, pontos } = await searchParams;
  const c = await um<Cliente>(
    `SELECT u.*, p.nome AS padrinho FROM utilizadores u LEFT JOIN utilizadores p ON p.id = u.convidado_por WHERE u.id = ? AND u.papel = 'cliente'`,
    id
  );
  if (!c) notFound();
  const d = (await um<DefinicoesPontos>("SELECT * FROM definicoes_pontos WHERE id = 1"))!;
  const movimentos = await todos<Movimento>("SELECT * FROM movimentos_pontos WHERE utilizador_id = ? ORDER BY criado_em DESC LIMIT 30", id);
  const reservas = await todos<{ id: string; codigo: string; titulo: string; preco: number | null }>(
    `SELECT r.id, r.codigo, p.titulo, p.preco_promocional AS preco FROM reservas r JOIN promocoes p ON p.id = r.promocao_id
     WHERE r.utilizador_id = ? AND r.estado = 'pendente' ORDER BY r.criado_em`,
    id
  );
  const podeResgatar = c.pontos >= d.pontos_para_resgate;

  return (
    <>
      <Link href="/admin/clientes" className="text-sm font-semibold text-salmao-600">
        ← Clientes
      </Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{c.nome ?? c.email}</h1>
          <p className="text-sm text-zinc-500">
            {c.email} {c.telefone && `· ${c.telefone}`} · cartão <span className="font-mono">{c.codigo_convite}</span>
            {c.padrinho && ` · convidado por ${c.padrinho}`}
            {!c.aceita_emails && <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600">📭 não recebe emails</span>}
          </p>
        </div>
        <div className="rounded-2xl bg-tinta px-5 py-3 text-white">
          <p className="text-xs opacity-60">Saldo</p>
          <p className="text-2xl font-extrabold">{c.pontos} pts</p>
        </div>
      </div>

      {ok && (
        <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {MENSAGENS[ok]} {ok === "compra" && pontos ? `(+${pontos} pontos)` : ""}
        </p>
      )}
      {erro && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">Pontos insuficientes para o desconto.</p>}

      {c.premio_boas_vindas && !c.premio_usado && (
        <Cartao className="mb-4 flex flex-wrap items-center justify-between gap-3 border-salmao-200 bg-salmao-50">
          <p className="text-sm">
            🎁 <b>Prémio de boas-vindas por entregar:</b> {c.premio_boas_vindas}
          </p>
          <form action={marcarPremioUsado}>
            <input type="hidden" name="id" value={c.id} />
            <Botao>Marcar como entregue</Botao>
          </form>
        </Cartao>
      )}

      {reservas.length > 0 && (
        <Cartao className="mb-4">
          <p className="mb-3 font-semibold">🎟️ Promoções reservadas</p>
          <div className="space-y-2">
            {reservas.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-zinc-50 p-3">
                <span className="rounded-lg bg-tinta px-2.5 py-1 font-mono text-sm font-bold text-white">{r.codigo}</span>
                <span className="flex-1 text-sm font-medium">
                  {r.titulo} · {euros(r.preco)}
                </span>
                <form action={marcarReservaUsada}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="voltar" value={`/admin/clientes/${c.id}`} />
                  <Botao>Marcar como usada</Botao>
                </form>
              </div>
            ))}
          </div>
        </Cartao>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Cartao>
          <p className="font-semibold">🍣 Registar compra</p>
          <p className="mb-3 text-xs text-zinc-500">{d.pontos_por_euro} ponto(s) por cada 1 € gasto.</p>
          <form action={registarCompra} className="flex gap-2">
            <input type="hidden" name="id" value={c.id} />
            <input name="valor" type="number" step="0.01" min="0" required placeholder="Valor da conta (€)" className={input} />
            <Botao>Somar</Botao>
          </form>
        </Cartao>
        <Cartao>
          <p className="font-semibold">🎁 Aplicar desconto</p>
          <p className="mb-3 text-xs text-zinc-500">
            Usa {d.pontos_para_resgate} pontos para {euros(d.valor_resgate_eur)} de desconto.
          </p>
          <form action={resgatarDesconto}>
            <input type="hidden" name="id" value={c.id} />
            <Botao disabled={!podeResgatar} className="w-full">
              {podeResgatar ? `Descontar ${euros(d.valor_resgate_eur)}` : `Faltam ${d.pontos_para_resgate - c.pontos} pontos`}
            </Botao>
          </form>
        </Cartao>
      </div>

      <Cartao className="mt-4">
        <p className="mb-3 font-semibold">✏️ Ajuste manual</p>
        <form action={ajustarPontos} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={c.id} />
          <input name="pontos" type="number" required placeholder="+/- pontos" className={`${input} w-32`} />
          <input name="motivo" placeholder="Motivo (ex.: oferta de aniversário)" className={`${input} min-w-48 flex-1`} />
          <Botao variante="secundario">Ajustar</Botao>
        </form>
      </Cartao>

      <h2 className="mb-3 mt-8 text-lg font-bold">Histórico</h2>
      {movimentos.length === 0 ? (
        <p className="text-sm text-zinc-500">Sem movimentos.</p>
      ) : (
        <Cartao className="divide-y divide-zinc-100 p-0">
          {movimentos.map((m) => (
            <div key={m.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <div>
                <p className="font-medium">{m.descricao}</p>
                <p className="text-xs text-zinc-400">{new Date(m.criado_em + "Z").toLocaleString("pt-PT")}</p>
              </div>
              <span className={`font-bold ${m.pontos >= 0 ? "text-emerald-600" : "text-salmao-600"}`}>
                {m.pontos >= 0 ? "+" : ""}
                {m.pontos}
              </span>
            </div>
          ))}
        </Cartao>
      )}
    </>
  );
}
