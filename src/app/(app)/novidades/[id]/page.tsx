import Link from "next/link";
import { notFound } from "next/navigation";
import { novidade as obterNovidade } from "@/lib/consultas";
import { Imagem } from "@/components/imagem";

export default async function Novidade({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = await obterNovidade(id);
  if (!n) notFound();
  return (
    <article>
      <Link href="/novidades" className="text-sm font-semibold text-salmao-600">
        ← Novidades
      </Link>
      {n.imagem_url && <Imagem src={n.imagem_url} alt={n.titulo} className="mt-4 h-56 w-full rounded-3xl" />}
      <p className="mt-5 text-sm font-semibold text-salmao-600">
        {new Date(n.publicado_em).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" })}
      </p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{n.titulo}</h1>
      <p className="mt-4 whitespace-pre-line leading-relaxed text-zinc-700">{n.conteudo}</p>
    </article>
  );
}
