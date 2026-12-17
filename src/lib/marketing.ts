import { buildPushPayload } from "@block65/webcrypto-web-push";
import { cf, db, executar, novoId, todos, um } from "./db";

export const IDADE_SQL = `(CAST(strftime('%Y','now') AS INTEGER) - CAST(strftime('%Y', data_nascimento) AS INTEGER)
  - (strftime('%m-%d','now') < strftime('%m-%d', data_nascimento)))`;

export type Publico =
  | { tipo: "todos" }
  | { tipo: "cliente"; clienteId: string }
  | { tipo: "idade"; min: number | null; max: number | null };

type Destinatario = { id: string; email: string; nome: string | null; aceita_emails: number; token_emails: string | null };

export async function destinatarios(p: Publico): Promise<Destinatario[]> {
  if (p.tipo === "cliente") return todos<Destinatario>("SELECT id, email, nome, aceita_emails, token_emails FROM utilizadores WHERE id = ? AND papel = 'cliente'", p.clienteId);
  if (p.tipo === "idade")
    return todos<Destinatario>(
      `SELECT id, email, nome, aceita_emails, token_emails FROM utilizadores WHERE papel = 'cliente' AND data_nascimento IS NOT NULL
         AND ${IDADE_SQL} >= ? AND ${IDADE_SQL} <= ?`,
      p.min ?? 0,
      p.max ?? 150
    );
  return todos<Destinatario>("SELECT id, email, nome, aceita_emails, token_emails FROM utilizadores WHERE papel = 'cliente'");
}

export async function descreverPublico(p: Publico) {
  if (p.tipo === "todos") return "Todos os clientes";
  if (p.tipo === "cliente") {
    const c = await um<{ nome: string | null; email: string }>("SELECT nome, email FROM utilizadores WHERE id = ?", p.clienteId);
    return `Cliente: ${c?.nome ?? c?.email ?? "?"}`;
  }
  if (p.min !== null && p.max !== null) return `Idades ${p.min} a ${p.max} anos`;
  if (p.min !== null) return `Idade ${p.min}+ anos`;
  if (p.max !== null) return `Idade até ${p.max} anos`;
  return "Clientes com data de nascimento";
}

type Mensagem = { titulo: string; mensagem: string; link: string | null };

/** Push para todos os dispositivos dos utilizadores indicados. Remove subscrições expiradas. */
async function enviarPush(ids: string[], m: Mensagem) {
  const env = await cf();
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return { enviados: 0, erro: "Push não configurado (faltam chaves VAPID)" };
  const vapid = { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
  let enviados = 0;
  for (let i = 0; i < ids.length; i += 50) {
    const lote = ids.slice(i, i + 50);
    const subs = await todos<{ endpoint: string; p256dh: string; auth: string }>(
      `SELECT endpoint, p256dh, auth FROM subscricoes_push WHERE utilizador_id IN (${lote.map(() => "?").join(",")})`,
      ...lote
    );
    const resultados = await Promise.allSettled(
      subs.map(async (s) => {
        const payload = await buildPushPayload(
          { data: JSON.stringify(m), options: { ttl: 86400 } },
          { endpoint: s.endpoint, expirationTime: null, keys: { p256dh: s.p256dh, auth: s.auth } },
          vapid
        );
        const r = await fetch(s.endpoint, payload);
        if (r.status === 404 || r.status === 410) await executar("DELETE FROM subscricoes_push WHERE endpoint = ?", s.endpoint);
        if (!r.ok) throw new Error(`push ${r.status}`);
      })
    );
    enviados += resultados.filter((r) => r.status === "fulfilled").length;
  }
  return { enviados, erro: null };
}

function htmlEmail(m: Mensagem, nome: string | null, restaurante: string, base: string, sair: string) {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const link = m.link ? (m.link.startsWith("http") ? m.link : base + m.link) : base;
  return `<!doctype html><html><body style="margin:0;background:#f7f7f9;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table width="100%" style="max-width:520px;background:#fff;border-radius:24px;overflow:hidden">
    <tr><td style="background:linear-gradient(135deg,#ff6b47,#ff8a6b);padding:28px 32px;color:#fff;font-size:22px;font-weight:800">🍣 ${esc(restaurante)}</td></tr>
    <tr><td style="padding:32px;color:#14141f">
      <p style="margin:0 0 8px;color:#71717a">Olá${nome ? " " + esc(nome.split(" ")[0]) : ""}! 👋</p>
      <h1 style="margin:0 0 16px;font-size:24px">${esc(m.titulo)}</h1>
      <p style="margin:0 0 24px;font-size:16px;line-height:1.6;white-space:pre-line">${esc(m.mensagem)}</p>
      <a href="${esc(link)}" style="display:inline-block;background:#ff6b47;color:#fff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:999px">Abrir a app</a>
    </td></tr>
  </table>
  <p style="color:#a1a1aa;font-size:12px;margin-top:16px;line-height:1.6">Recebeste este email por seres membro do ${esc(restaurante)} Club.<br>
  Não queres receber mais emails? <a href="${esc(sair)}" style="color:#71717a;text-decoration:underline">Deixar de receber</a></p>
  </td></tr></table></body></html>`;
}

async function enviarEmails(todosDest: Destinatario[], m: Mensagem, base: string) {
  const env = await cf();
  const remetente = (env.EMAIL_REMETENTE as string) || "";
  if (!remetente || !env.EMAIL) return { enviados: 0, saltados: 0, erro: "Email não configurado (falta o endereço de envio)" };
  const lista = todosDest.filter((d) => d.aceita_emails);
  const saltados = todosDest.length - lista.length;
  // Garante que todos têm token para o link "Deixar de receber"
  for (const d of lista)
    if (!d.token_emails) {
      d.token_emails = crypto.randomUUID().replace(/-/g, "");
      await executar("UPDATE utilizadores SET token_emails = ? WHERE id = ?", d.token_emails, d.id);
    }
  const r = await um<{ nome: string }>("SELECT nome FROM restaurante WHERE id = 1");
  const nomeRest = r?.nome ?? "Restaurante";
  const linkApp = m.link ? (m.link.startsWith("http") ? m.link : base + m.link) : base;
  let enviados = 0;
  let erro: string | null = null;
  let semCabecalhos = false;

  const enviarUm = async (d: Destinatario) => {
    const sair = `${base}/emails/sair?t=${d.token_emails}`;
    const sairDireto = `${base}/api/emails/sair?t=${d.token_emails}`;
    const msg = {
      from: { email: remetente, name: nomeRest },
      to: d.email,
      subject: m.titulo,
      text: `${m.titulo}\n\n${m.mensagem}\n\n${linkApp}\n\n—\nNão queres receber mais emails? ${sair}`,
      html: htmlEmail(m, d.nome, nomeRest, base, sair),
    };
    if (semCabecalhos) return env.EMAIL.send(msg);
    try {
      // Botão "Cancelar subscrição" do Gmail/Outlook (RFC 8058)
      return await env.EMAIL.send({
        ...msg,
        headers: { "List-Unsubscribe": `<${sairDireto}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      });
    } catch (e) {
      // Se o serviço não aceitar estes cabeçalhos, envia sem eles
      if (/header/i.test(String((e as Error)?.message))) {
        semCabecalhos = true;
        return env.EMAIL.send(msg);
      }
      throw e;
    }
  };

  for (let i = 0; i < lista.length; i += 10) {
    const resultados = await Promise.allSettled(lista.slice(i, i + 10).map(enviarUm));
    enviados += resultados.filter((x) => x.status === "fulfilled").length;
    const falha = resultados.find((x) => x.status === "rejected") as PromiseRejectedResult | undefined;
    if (falha) erro = String(falha.reason?.message ?? falha.reason);
  }
  return { enviados, saltados, erro };
}

export async function enviarCampanha(opts: Mensagem & { publico: Publico; app: boolean; push: boolean; email: boolean; base: string }) {
  const lista = await destinatarios(opts.publico);
  const id = novoId();
  const m = { titulo: opts.titulo, mensagem: opts.mensagem, link: opts.link };
  await executar(
    "INSERT INTO campanhas (id, titulo, mensagem, link, canal_app, canal_push, canal_email, publico, destinatarios) VALUES (?,?,?,?,?,?,?,?,?)",
    id, m.titulo, m.mensagem, m.link, opts.app ? 1 : 0, opts.push ? 1 : 0, opts.email ? 1 : 0, await descreverPublico(opts.publico), lista.length
  );
  // Sino na app (fica guardado para reler)
  if (opts.app || opts.push) {
    const base = await db();
    for (let i = 0; i < lista.length; i += 50) {
      await base.batch(
        lista.slice(i, i + 50).map((d) =>
          base
            .prepare("INSERT INTO notificacoes (id, utilizador_id, campanha_id, titulo, mensagem, link) VALUES (?,?,?,?,?,?)")
            .bind(novoId(), d.id, id, m.titulo, m.mensagem, m.link)
        )
      );
    }
  }
  const erros: string[] = [];
  let push = 0;
  let emails = 0;
  if (opts.push && lista.length) {
    const r = await enviarPush(lista.map((d) => d.id), m);
    push = r.enviados;
    if (r.erro) erros.push(r.erro);
  }
  if (opts.email && lista.length) {
    const r = await enviarEmails(lista, m, opts.base);
    emails = r.enviados;
    if (r.saltados) erros.push(`${r.saltados} cliente(s) não querem emails`);
    if (r.erro) erros.push(r.erro);
  }
  await executar("UPDATE campanhas SET push_enviados = ?, emails_enviados = ?, erros = ? WHERE id = ?", push, emails, erros.join(" · ") || null, id);
  return id;
}
