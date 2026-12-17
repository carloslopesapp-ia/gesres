import Link from "next/link";
import { restaurante } from "@/lib/consultas";
import { utilizadorAtual } from "@/lib/auth";
import { NavInferior } from "@/components/app/nav-inferior";
import { RegistarSW } from "@/components/app/registar-sw";

export const dynamic = "force-dynamic";

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const [r, u] = await Promise.all([restaurante(), utilizadorAtual()]);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-20 border-b border-zinc-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-salmao-500 text-lg shadow-md shadow-salmao-500/30">🍣</span>
            <span className="text-lg font-extrabold tracking-tight">{r.nome}</span>
          </Link>
          <Link
            href="/conta"
            className="rounded-full bg-tinta px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-700"
          >
            {u ? `⭐ ${u.pontos} pontos` : "⭐ Entrar no clube"}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-28 pt-5">{children}</main>
      <NavInferior />
      <RegistarSW />
    </div>
  );
}
