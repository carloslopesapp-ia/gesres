import Link from "next/link";
import { restaurante } from "@/lib/consultas";
import { utilizadorAtual } from "@/lib/auth";
import { NavInferior } from "@/components/app/nav-inferior";
import { RegistarSW } from "@/components/app/registar-sw";
import { sairCliente } from "./conta/acoes";

export const dynamic = "force-dynamic";

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const [r, u] = await Promise.all([restaurante(), utilizadorAtual()]);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-20 border-b border-zinc-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-salmao-500 text-lg shadow-md shadow-salmao-500/30">🍣</span>
            <span className="max-w-[9rem] truncate text-lg font-extrabold tracking-tight sm:max-w-none">{r.nome}</span>
          </Link>
          {u ? (
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full bg-zinc-100 py-1 pl-3 pr-1 text-sm font-bold [&::-webkit-details-marker]:hidden">
                ⭐ {u.pontos}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-salmao-500 text-sm font-extrabold text-white">
                  {(u.nome ?? u.email).charAt(0).toUpperCase()}
                </span>
              </summary>
              <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-xl">
                <div className="border-b border-zinc-100 px-4 py-3">
                  <p className="truncate font-bold">{u.nome ?? "Cliente"}</p>
                  <p className="truncate text-xs text-zinc-500">{u.email}</p>
                </div>
                <Link href="/conta" className="block px-4 py-3 text-sm font-semibold hover:bg-zinc-50">
                  ⭐ O meu cartão
                </Link>
                <Link href="/conta#reservas" className="block px-4 py-3 text-sm font-semibold hover:bg-zinc-50">
                  🎟️ As minhas reservas
                </Link>
                <form action={sairCliente} className="border-t border-zinc-100">
                  <button className="w-full px-4 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50">↩ Sair</button>
                </form>
              </div>
            </details>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link href="/entrar" className="rounded-full px-3 py-2 text-sm font-bold text-tinta hover:bg-zinc-100">
                Entrar
              </Link>
              <Link href="/registar" className="rounded-full bg-salmao-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-salmao-500/30">
                Registar
              </Link>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-28 pt-5">{children}</main>
      <NavInferior />
      <RegistarSW />
    </div>
  );
}
