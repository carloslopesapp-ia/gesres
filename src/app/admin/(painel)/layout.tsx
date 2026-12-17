import { Suspense } from "react";
import { exigirAdmin } from "@/lib/auth";
import { Navegacao } from "./navegacao";
import { sair } from "../acoes";

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  const admin = await exigirAdmin();
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="border-b border-zinc-200/70 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-salmao-500 text-xl shadow-md shadow-salmao-500/30">🍣</span>
            <div>
              <p className="font-bold leading-tight">Gesres</p>
              <p className="text-xs text-zinc-500">Backoffice</p>
            </div>
          </div>
        </div>
        <Suspense>
          <Navegacao />
        </Suspense>
        <div className="hidden px-5 pb-6 lg:absolute lg:bottom-0 lg:block lg:w-full">
          <p className="truncate text-xs text-zinc-500">{admin.email}</p>
          <form action={sair}>
            <button className="mt-1 text-sm font-semibold text-salmao-600 hover:underline">Terminar sessão</button>
          </form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
