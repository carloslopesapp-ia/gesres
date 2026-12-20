"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const LINKS = [
  { href: "/admin", rotulo: "Início", icone: "🏠" },
  { href: "/admin/itens?tipo=prato", rotulo: "Pratos", icone: "🍣" },
  { href: "/admin/itens?tipo=bebida", rotulo: "Bebidas", icone: "🍵" },
  { href: "/admin/itens?tipo=sobremesa", rotulo: "Sobremesas", icone: "🍡" },
  { href: "/admin/ementas", rotulo: "Ementas", icone: "📋" },
  { href: "/admin/promocoes", rotulo: "Promoções", icone: "🔥" },
  { href: "/admin/novidades", rotulo: "Novidades", icone: "✨" },
  { href: "/admin/reservas", rotulo: "Reservas", icone: "🎟️" },
  { href: "/admin/marketing", rotulo: "Marketing", icone: "📣" },
  { href: "/admin/clientes", rotulo: "Clientes", icone: "👥" },
  { href: "/admin/categorias", rotulo: "Categorias", icone: "🗂️" },
  { href: "/admin/tags", rotulo: "Restrições", icone: "🏷️" },
  { href: "/admin/pontos", rotulo: "Pontos", icone: "⭐" },
  { href: "/admin/restaurante", rotulo: "Restaurante", icone: "📍" },
];

export function Navegacao() {
  const caminho = usePathname();
  const tipo = useSearchParams().get("tipo");
  const ativo = (href: string) => {
    const [base, query] = href.split("?");
    if (base === "/admin") return caminho === "/admin";
    if (base === "/admin/itens") {
      const t = new URLSearchParams(query).get("tipo");
      return caminho.startsWith("/admin/itens") && (tipo ?? "prato") === t;
    }
    return caminho.startsWith(base);
  };
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
            ativo(l.href) ? "bg-salmao-50 text-salmao-700" : "text-zinc-600 hover:bg-zinc-50"
          }`}
        >
          <span>{l.icone}</span>
          {l.rotulo}
        </Link>
      ))}
    </nav>
  );
}
