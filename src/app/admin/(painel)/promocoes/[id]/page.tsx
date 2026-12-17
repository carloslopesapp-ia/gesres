import { notFound } from "next/navigation";
import { um } from "@/lib/db";
import type { Promocao } from "@/lib/tipos";
import { Cabecalho } from "@/components/ui";
import { FormPromocao } from "../form-promocao";

export default async function EditarPromocao({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const promo = await um<Promocao>("SELECT * FROM promocoes WHERE id = ?", id);
  if (!promo) notFound();
  return (
    <>
      <Cabecalho titulo={`Editar · ${promo.titulo}`} />
      <FormPromocao promo={promo} />
    </>
  );
}
