import Link from "next/link";
import { marcarReservaUsada } from "@/app/admin/acoes";
import { todos } from "@/lib/db";
import { euros } from "@/lib/tipos";
import { Botao, Cabecalho, Cartao, Vazio } from "@/components/ui";

type Reserva = { id: string; codigo: string; estado: string; criado_em: string; usado_em: string | null; titulo: string; preco: number | null; cliente_id: string; cliente: string | null; email: string };

const ESTADOS: Record<string, string> = {
  pendente: "bg-amber-50 text-amber-700",
  usada: "bg-emerald-50 text-emerald-700",
  cancelada: "bg-zinc-100 text-zinc-500",
};

export default async function Reservas({ searchParams }: { searchParams: Promise<{ q?: string; ok?: string; estado?: string }> }) {
  const { q, ok, estado = "pendente" } = await searchParams;
  const termo = `%${(q ?? "").trim().toUpperCase()}%`;
  const reservas = await todos<Reserva>(
    `SELECT r.id, r.codigo, r.estado, r.criado_em, r.usado_em, p.titulo, p.preco_promocional AS preco,
            u.id AS cliente_id, u.nome AS cliente, u.email
     FROM reservas r JOIN promocoes p ON p.id = r.promocao_id JOIN utilizadores u ON u.id = r.utilizador_id
     WHERE (?1 = 'todas' OR r.estado = ?1) AND (UPPER(r.codigo) LIKE ?2 OR UPPER(u.nome) LIKE ?2 OR UPPER(u.email) LIKE ?2)
     ORDER BY r.criado_em DESC LIMIT 100`,
    estado,
    termo
  );
  const filtros = [
    ["pendente", "Por usar"],
    ["usada", "Usadas"],
    ["todas", "Todas"],
  ];
  return (
    <>
      <Cabecalho titulo="🎟️ Reservas" subtitulo="Promoções reservadas pelos clientes na app. Pesquisa pelo código que o cliente mostra." />
      {ok && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">✓ Reserva marcada como usada e pontos somados ao cliente.</p>}
      <form className="mb-4 flex gap-2">
        <input type="hidden" name="estado" value={estado} />
        <input
          name="q"
          defaultValue={q}
          placeholder="🔍 Código (ex.: R-AB12C) ou cliente…"
          className="w-full rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm uppercase outline-none placeholder:normal-case focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100"
        />
      </form>
      <div className="mb-5 flex gap-2">
        {filtros.map(([v, r]) => (
          <Link
            key={v}
            href={`/admin/reservas?estado=${v}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${estado === v ? "bg-tinta text-white" : "bg-white text-zinc-600 ring-1 ring-zinc-200"}`}
          >
            {r}
          </Link>
        ))}
      </div>
      {reservas.length === 0 ? (
        <Vazio texto="Sem reservas aqui." />
      ) : (
        <Cartao className="divide-y divide-zinc-100 p-0">
          {reservas.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
              <span className="rounded-xl bg-tinta px-3 py-1.5 font-mono text-sm font-bold text-white">{r.codigo}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{r.titulo}</p>
                <p className="text-xs text-zinc-500">
                  <Link href={`/admin/clientes/${r.cliente_id}`} className="font-medium text-salmao-600 hover:underline">
                    {r.cliente ?? r.email}
                  </Link>{" "}
                  · {euros(r.preco)} · {new Date(r.criado_em + "Z").toLocaleDateString("pt-PT")}
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTADOS[r.estado]}`}>{r.estado}</span>
              {r.estado === "pendente" && (
                <form action={marcarReservaUsada}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="voltar" value={`/admin/reservas?estado=${estado}`} />
                  <Botao>Marcar como usada</Botao>
                </form>
              )}
            </div>
          ))}
        </Cartao>
      )}
    </>
  );
}
