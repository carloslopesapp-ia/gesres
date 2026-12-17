import { redirect } from "next/navigation";
import { utilizadorAtual } from "@/lib/auth";
import { todos } from "@/lib/db";
import { AtivarPush } from "@/components/app/ativar-push";
import { abrirNotificacao, apagarNotificacao, apagarTodas, marcarLida, marcarTodasLidas } from "./acoes";

export const metadata = { title: "Notificações" };

type Notificacao = { id: string; titulo: string; mensagem: string; link: string | null; lida: number; criado_em: string };

function quando(data: string) {
  const d = new Date(data + "Z");
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  if (min < 1440) return `há ${Math.round(min / 60)} h`;
  return d.toLocaleDateString("pt-PT", { day: "numeric", month: "short" });
}

export default async function Notificacoes() {
  const u = await utilizadorAtual();
  if (!u) redirect("/entrar");
  const lista = await todos<Notificacao>("SELECT * FROM notificacoes WHERE utilizador_id = ? ORDER BY criado_em DESC LIMIT 100", u.id);
  const porLer = lista.filter((n) => !n.lida).length;
  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Notificações</h1>
          <p className="mt-1 text-zinc-500">{porLer > 0 ? `${porLer} por ler` : "Estás em dia ✓"}</p>
        </div>
      </div>

      <div className="mt-4">
        <AtivarPush />
      </div>

      {lista.length > 0 && (
        <div className="mt-4 flex gap-2">
          {porLer > 0 && (
            <form action={marcarTodasLidas}>
              <button className="rounded-full bg-zinc-100 px-4 py-2 text-xs font-bold">✓ Marcar todas como lidas</button>
            </form>
          )}
          <form action={apagarTodas}>
            <button className="rounded-full bg-zinc-100 px-4 py-2 text-xs font-bold text-red-600">🗑 Apagar todas</button>
          </form>
        </div>
      )}

      <div className="mt-4 space-y-2">
        {lista.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-zinc-500">
            <span className="text-5xl">🔔</span>
            Ainda não tens notificações.
          </div>
        ) : (
          lista.map((n) => (
            <article key={n.id} className={`relative rounded-3xl p-4 transition ${n.lida ? "bg-zinc-50" : "bg-salmao-50 ring-1 ring-salmao-200"}`}>
              <form action={abrirNotificacao}>
                <input type="hidden" name="id" value={n.id} />
                <button className="block w-full pr-8 text-left">
                  <div className="flex items-center gap-2">
                    {!n.lida && <span className="h-2 w-2 shrink-0 rounded-full bg-salmao-500" />}
                    <p className={`font-bold ${n.lida ? "text-zinc-700" : ""}`}>{n.titulo}</p>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-sm text-zinc-600">{n.mensagem}</p>
                  <p className="mt-2 text-xs text-zinc-400">
                    {quando(n.criado_em)} {n.link && "· tocar para abrir →"}
                  </p>
                </button>
              </form>
              <div className="absolute right-3 top-3 flex flex-col gap-1">
                <form action={apagarNotificacao}>
                  <input type="hidden" name="id" value={n.id} />
                  <button aria-label="Apagar" className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white hover:text-red-600">
                    🗑
                  </button>
                </form>
                <form action={marcarLida}>
                  <input type="hidden" name="id" value={n.id} />
                  <button aria-label={n.lida ? "Marcar como não lida" : "Marcar como lida"} className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white">
                    {n.lida ? "●" : "✓"}
                  </button>
                </form>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
