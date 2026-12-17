import Link from "next/link";
import { todos } from "@/lib/db";
import { Cabecalho, Cartao } from "@/components/ui";

export default async function Inicio() {
  const [c] = await todos<Record<string, number>>(`
    SELECT
      (SELECT COUNT(*) FROM itens WHERE tipo='prato') AS pratos,
      (SELECT COUNT(*) FROM itens WHERE tipo='bebida') AS bebidas,
      (SELECT COUNT(*) FROM itens WHERE tipo='sobremesa') AS sobremesas,
      (SELECT COUNT(*) FROM ementas) AS ementas,
      (SELECT COUNT(*) FROM promocoes WHERE ativo=1) AS promocoes,
      (SELECT COUNT(*) FROM novidades WHERE ativo=1) AS novidades,
      (SELECT COUNT(*) FROM utilizadores WHERE papel='cliente') AS clientes`);
  const blocos = [
    { rotulo: "Pratos", valor: c.pratos, href: "/admin/itens?tipo=prato", icone: "🍣" },
    { rotulo: "Bebidas", valor: c.bebidas, href: "/admin/itens?tipo=bebida", icone: "🍵" },
    { rotulo: "Sobremesas", valor: c.sobremesas, href: "/admin/itens?tipo=sobremesa", icone: "🍡" },
    { rotulo: "Ementas", valor: c.ementas, href: "/admin/ementas", icone: "📋" },
    { rotulo: "Promoções ativas", valor: c.promocoes, href: "/admin/promocoes", icone: "🔥" },
    { rotulo: "Novidades", valor: c.novidades, href: "/admin/novidades", icone: "✨" },
  ];
  return (
    <>
      <Cabecalho titulo="Olá 👋" subtitulo="Um resumo rápido do teu restaurante." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {blocos.map((b) => (
          <Link key={b.rotulo} href={b.href}>
            <Cartao className="transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="text-2xl">{b.icone}</span>
              <p className="mt-3 text-3xl font-bold">{b.valor}</p>
              <p className="text-sm text-zinc-500">{b.rotulo}</p>
            </Cartao>
          </Link>
        ))}
      </div>
      <Cartao className="mt-6 flex items-center justify-between bg-gradient-to-r from-salmao-500 to-salmao-400 text-white">
        <div>
          <p className="text-sm opacity-90">Clientes registados</p>
          <p className="text-3xl font-bold">{c.clientes}</p>
        </div>
        <span className="text-4xl">⭐</span>
      </Cartao>
    </>
  );
}
