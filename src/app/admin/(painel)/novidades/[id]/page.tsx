import { notFound } from "next/navigation";
import { um } from "@/lib/db";
import type { Novidade } from "@/lib/tipos";
import { Cabecalho } from "@/components/ui";
import { FormNovidade } from "../form-novidade";

export default async function EditarNovidade({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const novidade = await um<Novidade>("SELECT * FROM novidades WHERE id = ?", id);
  if (!novidade) notFound();
  return (
    <>
      <Cabecalho titulo={`Editar · ${novidade.titulo}`} />
      <FormNovidade novidade={novidade} />
    </>
  );
}
