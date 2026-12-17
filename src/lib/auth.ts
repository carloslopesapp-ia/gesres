import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { executar, novoId, um } from "./db";

const COOKIE = "gesres_sessao";
const DURACAO_DIAS = 30;
const ITERACOES = 100_000;

export type Utilizador = {
  id: string;
  email: string;
  nome: string | null;
  papel: "admin" | "cliente";
  pontos: number;
};

function paraHex(buf: ArrayBuffer | Uint8Array) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function deHex(hex: string) {
  return new Uint8Array(hex.match(/.{2}/g)!.map((h) => parseInt(h, 16)));
}

async function derivar(password: string, sal: Uint8Array) {
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal as BufferSource, iterations: ITERACOES }, chave, 256);
}

export async function hashPassword(password: string) {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  return `${paraHex(sal)}:${paraHex(await derivar(password, sal))}`;
}

export async function verificarPassword(password: string, guardado: string) {
  const [sal, hash] = guardado.split(":");
  if (!sal || !hash) return false;
  return paraHex(await derivar(password, deHex(sal))) === hash;
}

export function gerarCodigoConvite() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return [...crypto.getRandomValues(new Uint8Array(6))].map((n) => letras[n % letras.length]).join("");
}

export async function criarSessao(utilizadorId: string) {
  const id = paraHex(crypto.getRandomValues(new Uint8Array(32)));
  const expira = new Date(Date.now() + DURACAO_DIAS * 86_400_000);
  await executar("INSERT INTO sessoes (id, utilizador_id, expira_em) VALUES (?, ?, ?)", id, utilizadorId, expira.toISOString());
  (await cookies()).set(COOKIE, id, { httpOnly: true, secure: true, sameSite: "lax", path: "/", expires: expira });
}

export async function terminarSessao() {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id) await executar("DELETE FROM sessoes WHERE id = ?", id);
  jar.delete(COOKIE);
}

export async function utilizadorAtual(): Promise<Utilizador | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  return um<Utilizador>(
    `SELECT u.id, u.email, u.nome, u.papel, u.pontos FROM sessoes s
     JOIN utilizadores u ON u.id = s.utilizador_id
     WHERE s.id = ? AND s.expira_em > ?`,
    id,
    new Date().toISOString()
  );
}

/** Garante que quem pede é administrador; caso contrário envia para o login. */
export async function exigirAdmin() {
  const u = await utilizadorAtual();
  if (!u || u.papel !== "admin") redirect("/admin/login");
  return u;
}

export async function existeAdmin() {
  return !!(await um("SELECT id FROM utilizadores WHERE papel = 'admin' LIMIT 1"));
}

export { novoId };
