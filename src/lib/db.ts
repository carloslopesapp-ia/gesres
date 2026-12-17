import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Acesso às bindings da Cloudflare (D1 e R2). */
export async function cf() {
  const { env } = await getCloudflareContext({ async: true });
  return env as CloudflareEnv;
}

export async function db() {
  return (await cf()).DB;
}

export async function todos<T>(sql: string, ...params: unknown[]): Promise<T[]> {
  const res = await (await db()).prepare(sql).bind(...params).all<T>();
  return res.results ?? [];
}

export async function um<T>(sql: string, ...params: unknown[]): Promise<T | null> {
  return (await (await db()).prepare(sql).bind(...params).first<T>()) ?? null;
}

export async function executar(sql: string, ...params: unknown[]) {
  return (await db()).prepare(sql).bind(...params).run();
}

export function novoId() {
  return crypto.randomUUID();
}
