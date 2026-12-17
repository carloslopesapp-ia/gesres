import Link from "next/link";
import QRCode from "qrcode";
import { utilizadorAtual } from "@/lib/auth";
import { todos, um } from "@/lib/db";
import { definicoesPontos, restaurante } from "@/lib/consultas";
import { origem } from "@/lib/origem";
import { euros } from "@/lib/tipos";
import { Partilhar } from "@/components/app/partilhar";
import { guardarNascimento, mudarEmails, sairCliente } from "./acoes";
import { cancelarReserva } from "../promocoes/acoes";

export const metadata = { title: "Cartão de pontos" };

type Movimento = { id: string; tipo: string; pontos: number; valor_eur: number | null; descricao: string | null; criado_em: string };

const ICONES: Record<string, string> = { compra: "🍣", resgate: "🎁", convite: "🤝", ajuste: "✏️" };

export default async function Conta({ searchParams }: { searchParams: Promise<{ bemvindo?: string; reserva?: string }> }) {
  const [u, d, r] = await Promise.all([utilizadorAtual(), definicoesPontos(), restaurante()]);
  if (!u) return <ComoFunciona nome={r.nome} d={d} />;

  const { bemvindo, reserva } = await searchParams;
  const reservas = await todos<{ id: string; codigo: string; titulo: string; preco_promocional: number | null; data_fim: string | null }>(
    `SELECT r.id, r.codigo, p.titulo, p.preco_promocional, p.data_fim FROM reservas r JOIN promocoes p ON p.id = r.promocao_id
     WHERE r.utilizador_id = ? AND r.estado = 'pendente' ORDER BY r.criado_em DESC`,
    u.id
  );
  const extra = (await um<{ codigo_convite: string; premio_boas_vindas: string | null; premio_usado: number; data_nascimento: string | null; aceita_emails: number }>(
    "SELECT codigo_convite, premio_boas_vindas, premio_usado, data_nascimento, aceita_emails FROM utilizadores WHERE id = ?",
    u.id
  ))!;
  const movimentos = await todos<Movimento>("SELECT * FROM movimentos_pontos WHERE utilizador_id = ? ORDER BY criado_em DESC LIMIT 20", u.id);
  const base = await origem();
  const qr = await QRCode.toString(`${base}/admin/clientes/codigo/${extra.codigo_convite}`, {
    type: "svg",
    margin: 0,
    color: { dark: "#14141f", light: "#ffffff" },
  });
  const descontos = Math.floor(u.pontos / d.pontos_para_resgate);
  const progresso = Math.min(100, ((u.pontos % d.pontos_para_resgate) / d.pontos_para_resgate) * 100);
  const faltam = d.pontos_para_resgate - (u.pontos % d.pontos_para_resgate);
  const linkConvite = `${base}/registar?convite=${extra.codigo_convite}`;

  return (
    <>
      {bemvindo && <p className="mb-4 rounded-3xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">🎉 Conta criada! Mostra o teu cartão no balcão para juntar pontos.</p>}

      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">Olá, {(u.nome ?? "").split(" ")[0] || "cliente"} 👋</h1>
        <form action={sairCliente}>
          <button className="rounded-full border border-red-200 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50">↩ Sair</button>
        </form>
      </div>

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-tinta via-zinc-800 to-zinc-700 p-6 text-white shadow-xl">
        <span className="absolute -right-8 -top-8 text-[8rem] opacity-10">🍣</span>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/60">{r.nome} Club</p>
            <p className="mt-1 text-xl font-extrabold">{u.nome ?? u.email}</p>
          </div>
          <span className="rounded-full bg-salmao-500 px-3 py-1 text-xs font-bold">{extra.codigo_convite}</span>
        </div>
        <p className="mt-6 text-5xl font-extrabold tracking-tight">
          {u.pontos} <span className="text-lg font-semibold text-white/60">pontos</span>
        </p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-gradient-to-r from-salmao-500 to-orange-300" style={{ width: `${progresso}%` }} />
        </div>
        <p className="mt-2 text-sm text-white/70">
          {descontos > 0 ? (
            <>
              🎁 Tens <b className="text-white">{descontos}× {euros(d.valor_resgate_eur)}</b> de desconto disponível!
            </>
          ) : (
            <>
              Faltam <b className="text-white">{faltam} {faltam === 1 ? "ponto" : "pontos"}</b> para {euros(d.valor_resgate_eur)} de desconto.
            </>
          )}
        </p>
      </section>

      <section className="mt-4 flex items-center gap-5 rounded-3xl border border-zinc-100 p-4">
        <div className="h-28 w-28 shrink-0 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-zinc-100" dangerouslySetInnerHTML={{ __html: qr }} />
        <div>
          <p className="font-bold">Mostra no balcão</p>
          <p className="text-sm text-zinc-500">O funcionário lê este código para somar pontos ou aplicar o teu desconto.</p>
        </div>
      </section>

      {!extra.data_nascimento && (
        <form action={guardarNascimento} className="mt-4 rounded-3xl bg-amber-50 p-4">
          <p className="font-bold">🎂 Quando fazes anos?</p>
          <p className="text-sm text-zinc-600">Indica a tua data de nascimento para receberes ofertas especiais.</p>
          <div className="mt-3 flex gap-2">
            <input name="data_nascimento" type="date" required className="flex-1 rounded-2xl border-0 bg-white px-4 py-3 outline-none ring-1 ring-amber-200 focus:ring-2 focus:ring-salmao-400" />
            <button className="rounded-full bg-tinta px-5 text-sm font-bold text-white">Guardar</button>
          </div>
        </form>
      )}

      {extra.premio_boas_vindas && !extra.premio_usado && (
        <section className="mt-4 flex items-center gap-4 rounded-3xl bg-salmao-50 p-4">
          <span className="text-3xl">🎁</span>
          <div>
            <p className="font-bold">Prémio de boas-vindas</p>
            <p className="text-sm text-zinc-600">{extra.premio_boas_vindas}. Mostra o cartão na tua próxima visita.</p>
          </div>
        </section>
      )}

      {reservas.length > 0 && (
        <section id="reservas" className="mt-6 scroll-mt-20">
          <h2 className="text-xl font-extrabold">As minhas reservas</h2>
          {reserva && <p className="mt-2 rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">✓ Promoção reservada! Mostra o código no restaurante.</p>}
          <div className="mt-3 space-y-3">
            {reservas.map((r) => (
              <div key={r.id} className="flex items-center gap-4 rounded-3xl border-2 border-dashed border-salmao-200 p-4">
                <div className="flex-1">
                  <p className="font-bold">{r.titulo}</p>
                  <p className="text-sm text-zinc-500">
                    {euros(r.preco_promocional)} {r.data_fim && `· até ${new Date(r.data_fim).toLocaleDateString("pt-PT")}`}
                  </p>
                  <form action={cancelarReserva}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="mt-1 text-xs font-semibold text-zinc-400 hover:text-zinc-600">Cancelar reserva</button>
                  </form>
                </div>
                <span className="rounded-2xl bg-tinta px-3 py-2 font-mono text-lg font-bold tracking-wider text-white">{r.codigo}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-6 rounded-3xl bg-gradient-to-br from-salmao-500 to-orange-400 p-5 text-white">
        <p className="text-lg font-extrabold">Convida amigos 🤝</p>
        <p className="mt-1 text-sm text-white/90">
          Ganhas <b>{d.pontos_quem_convida} pontos</b> por cada amigo que se registar. Ele recebe: {d.premio_amigo}.
        </p>
        <div className="mt-4">
          <Partilhar link={linkConvite} texto={`Junta-te ao ${r.nome} Club com o meu código ${extra.codigo_convite} e ganha: ${d.premio_amigo}!`} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold">Histórico</h2>
        {movimentos.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-zinc-50 p-6 text-center text-sm text-zinc-500">Ainda sem movimentos. A primeira visita conta! 🍱</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {movimentos.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-zinc-50 p-3">
                <span className="text-xl">{ICONES[m.tipo]}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{m.descricao}</p>
                  <p className="text-xs text-zinc-400">{new Date(m.criado_em + "Z").toLocaleDateString("pt-PT")}</p>
                </div>
                <span className={`font-extrabold ${m.pontos >= 0 ? "text-emerald-600" : "text-salmao-600"}`}>
                  {m.pontos >= 0 ? "+" : ""}
                  {m.pontos}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm">
        <span className="text-2xl">{extra.aceita_emails ? "📬" : "📭"}</span>
        <div className="flex-1">
          <p className="font-bold">Receber emails de promoções</p>
          <p className="text-xs text-zinc-500">{extra.aceita_emails ? "Ligado: recebes promoções e novidades por email." : "Desligado: não recebes emails de marketing."}</p>
        </div>
        <form action={mudarEmails}>
          <input type="hidden" name="aceita" value={extra.aceita_emails ? "0" : "1"} />
          <button
            aria-label={extra.aceita_emails ? "Desligar emails" : "Ligar emails"}
            className={`relative h-7 w-12 rounded-full transition ${extra.aceita_emails ? "bg-emerald-500" : "bg-zinc-300"}`}
          >
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${extra.aceita_emails ? "left-6" : "left-1"}`} />
          </button>
        </form>
      </section>

      <form action={sairCliente} className="mt-8">
        <button className="w-full rounded-full border border-red-200 py-3 text-sm font-bold text-red-600 hover:bg-red-50">↩ Terminar sessão</button>
      </form>
    </>
  );
}

function ComoFunciona({ nome, d }: { nome: string; d: Awaited<ReturnType<typeof definicoesPontos>> }) {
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
        <p className="mt-1 text-3xl font-extrabold">⭐ {nome} Club</p>
        <p className="mt-4 text-sm opacity-80">Junta pontos, desconta em compras e acede a promoções exclusivas.</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link href="/registar" className="rounded-full bg-salmao-500 py-3.5 text-center font-bold text-white shadow-lg shadow-salmao-500/30">
          Criar conta
        </Link>
        <Link href="/entrar" className="rounded-full bg-zinc-100 py-3.5 text-center font-bold">
          Entrar
        </Link>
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
    </>
  );
}
