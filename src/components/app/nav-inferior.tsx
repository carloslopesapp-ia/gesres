"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", rotulo: "Início", icone: "🏠" },
  { href: "/menu", rotulo: "Menu", icone: "🍣" },
  { href: "/promocoes", rotulo: "Promoções", icone: "🔥" },
  { href: "/novidades", rotulo: "Novidades", icone: "✨" },
  { href: "/contactos", rotulo: "Contactos", icone: "📍" },
];

export function NavInferior() {
  const caminho = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),12px)]">
      <div className="mx-auto flex max-w-md items-center justify-between rounded-3xl border border-zinc-100 bg-white/90 p-1.5 shadow-xl shadow-zinc-900/10 backdrop-blur-lg">
        {LINKS.map((l) => {
          const ativo = l.href === "/" ? caminho === "/" : caminho.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-semibold transition ${
                ativo ? "bg-salmao-500 text-white shadow-md shadow-salmao-500/30" : "text-zinc-500 hover:text-tinta"
              }`}
            >
              <span className="text-lg leading-none">{l.icone}</span>
              {l.rotulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
