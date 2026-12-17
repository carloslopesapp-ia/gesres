import { apagarCampanhas, enviarMarketing } from "@/app/admin/acoes";
import { todos, um } from "@/lib/db";
import { IDADE_SQL } from "@/lib/marketing";
import { AreaTexto, Botao, Cabecalho, Campo, Cartao } from "@/components/ui";
import { FormPublico } from "./form-publico";
import { BarraSelecao } from "./selecao";

type Campanha = {
  id: string;
  titulo: string;
  mensagem: string;
  publico: string;
  destinatarios: number;
  canal_app: number;
  canal_push: number;
  canal_email: number;
  push_enviados: number;
  emails_enviados: number;
  erros: string | null;
  criado_em: string;
};

export default async function Marketing({
  searchParams,
}: {
  searchParams: Promise<{ enviada?: string; apagadas?: string }>;
}) {
  const { enviada, apagadas } = await searchParams;
  const clientes = await todos<{
    id: string;
    nome: string | null;
    email: string;
  }>(
    "SELECT id, nome, email FROM utilizadores WHERE papel = 'cliente' ORDER BY nome",
  );
  const stats = (await um<{
    total: number;
    com_idade: number;
    com_push: number;
  }>(
    `SELECT (SELECT COUNT(*) FROM utilizadores WHERE papel='cliente') AS total,
            (SELECT COUNT(*) FROM utilizadores WHERE papel='cliente' AND data_nascimento IS NOT NULL) AS com_idade,
            (SELECT COUNT(DISTINCT utilizador_id) FROM subscricoes_push) AS com_push`,
  ))!;
  const faixas = await todos<{ faixa: string; n: number }>(
    `SELECT CASE WHEN ${IDADE_SQL} < 18 THEN 'Menos de 18' WHEN ${IDADE_SQL} < 25 THEN '18–24' WHEN ${IDADE_SQL} < 35 THEN '25–34'
       WHEN ${IDADE_SQL} < 50 THEN '35–49' ELSE '50+' END AS faixa, COUNT(*) AS n
     FROM utilizadores WHERE papel='cliente' AND data_nascimento IS NOT NULL GROUP BY faixa ORDER BY MIN(${IDADE_SQL})`,
  );
  const campanhas = await todos<Campanha>(
    "SELECT * FROM campanhas ORDER BY criado_em DESC LIMIT 30",
  );
  const ultima = enviada ? campanhas.find((c) => c.id === enviada) : null;

  return (
    <>
      <Cabecalho
        titulo="📣 Marketing"
        subtitulo="Envia mensagens para o sino da app, notificações push e email."
      />

      {ultima && (
        <div className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <b>✓ Enviada a {ultima.destinatarios} cliente(s).</b>
          {ultima.canal_push
            ? ` Push: ${ultima.push_enviados} dispositivo(s).`
            : ""}
          {ultima.canal_email ? ` Emails: ${ultima.emails_enviados}.` : ""}
          {ultima.erros && (
            <p className="mt-1 text-amber-700">⚠️ {ultima.erros}</p>
          )}
        </div>
      )}

      {apagadas && (
        <div className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          ✓ {apagadas} mensagem(ns) eliminada(s).
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-3">
        {[
          ["👥", stats.total, "clientes"],
          ["🎂", stats.com_idade, "com data de nascimento"],
          ["🔔", stats.com_push, "com push ativo"],
        ].map(([i, n, t]) => (
          <Cartao key={String(t)} className="p-4">
            <p className="text-2xl font-bold">
              {i} {n}
            </p>
            <p className="text-xs text-zinc-500">{t}</p>
          </Cartao>
        ))}
      </div>

      <Cartao>
        <form action={enviarMarketing} className="space-y-5">
          <Campo
            rotulo="Título"
            name="titulo"
            required
            maxLength={80}
            placeholder="Ex.: Hoje há 2x pontos! 🍣"
          />
          <AreaTexto
            rotulo="Mensagem"
            name="mensagem"
            required
            rows={4}
            maxLength={500}
            placeholder="Escreve a mensagem para os clientes…"
          />
          <Campo
            rotulo="Link ao abrir (opcional)"
            name="link"
            placeholder="/promocoes"
            ajuda="Página da app que abre ao tocar na notificação. Ex.: /promocoes, /menu"
          />

          <div>
            <span className="mb-2 block text-sm font-medium text-zinc-700">
              Canais
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                ["canal_app", "🔔 Sino da app", true],
                ["canal_push", "📲 Push no telemóvel", true],
                ["canal_email", "✉️ Email", false],
              ].map(([n, r, d]) => (
                <label key={String(n)} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name={String(n)}
                    defaultChecked={Boolean(d)}
                    className="peer sr-only"
                  />
                  <span className="inline-flex rounded-full border-2 border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-500 transition peer-checked:border-salmao-500 peer-checked:bg-salmao-50 peer-checked:text-salmao-700">
                    {r}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <FormPublico clientes={clientes} />

          <div className="flex items-center gap-3 border-t border-zinc-100 pt-5">
            <Botao>📣 Enviar agora</Botao>
            {faixas.length > 0 && (
              <p className="text-xs text-zinc-500">
                Idades: {faixas.map((f) => `${f.faixa} (${f.n})`).join(" · ")}
              </p>
            )}
          </div>
        </form>
      </Cartao>

      <h2 className="mb-3 mt-8 text-lg font-bold">Enviadas</h2>
      {campanhas.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Ainda não enviaste nenhuma mensagem.
        </p>
      ) : (
        <>
          <Cartao className="overflow-hidden p-0">
            <form
              id="form-enviadas"
              action={apagarCampanhas}
              className="divide-y divide-zinc-100"
            >
              <BarraSelecao formId="form-enviadas" />
              {campanhas.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer gap-4 px-5 py-3.5 hover:bg-zinc-50 has-[:checked]:bg-salmao-50"
                >
                  <input
                    type="checkbox"
                    name="ids"
                    value={c.id}
                    className="mt-1 h-4 w-4 shrink-0 accent-salmao-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold">{c.titulo}</p>
                      <p className="text-xs text-zinc-400">
                        {new Date(c.criado_em + "Z").toLocaleString("pt-PT")}
                      </p>
                    </div>
                    <p className="line-clamp-1 text-sm text-zinc-500">
                      {c.mensagem}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-2 text-xs text-zinc-500">
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5">
                        {c.publico}
                      </span>
                      <span>👥 {c.destinatarios}</span>
                      {c.canal_app ? <span>🔔 sino</span> : null}
                      {c.canal_push ? (
                        <span>📲 {c.push_enviados} push</span>
                      ) : null}
                      {c.canal_email ? (
                        <span>✉️ {c.emails_enviados} emails</span>
                      ) : null}
                      {c.erros && (
                        <span className="text-amber-600">⚠️ {c.erros}</span>
                      )}
                    </p>
                  </div>
                </label>
              ))}
            </form>
          </Cartao>
          <p className="mt-2 text-xs text-zinc-400">
            Os emails e push já entregues ficam no telemóvel/caixa de correio
            dos clientes; o sino da app é limpo.
          </p>
        </>
      )}
    </>
  );
}
