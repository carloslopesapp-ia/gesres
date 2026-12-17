import { utilizadorAtual } from "@/lib/auth";
import { cf, executar } from "@/lib/db";

export async function GET() {
  const env = await cf();
  return Response.json({ chave: env.VAPID_PUBLIC_KEY ?? null });
}

export async function POST(req: Request) {
  const u = await utilizadorAtual();
  if (!u) return new Response("Sem sessão", { status: 401 });
  const s = (await req.json()) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  if (!s.endpoint?.startsWith("https://") || !s.keys?.p256dh || !s.keys?.auth) return new Response("Subscrição inválida", { status: 400 });
  await executar(
    `INSERT INTO subscricoes_push (endpoint, utilizador_id, p256dh, auth) VALUES (?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET utilizador_id = excluded.utilizador_id, p256dh = excluded.p256dh, auth = excluded.auth`,
    s.endpoint, u.id, s.keys.p256dh, s.keys.auth
  );
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const u = await utilizadorAtual();
  if (!u) return new Response("Sem sessão", { status: 401 });
  const { endpoint } = (await req.json()) as { endpoint?: string };
  await executar("DELETE FROM subscricoes_push WHERE endpoint = ? AND utilizador_id = ?", endpoint ?? "", u.id);
  return Response.json({ ok: true });
}
