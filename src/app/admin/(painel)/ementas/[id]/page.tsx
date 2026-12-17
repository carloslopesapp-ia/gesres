import { notFound } from "next/navigation";
import { todos, um } from "@/lib/db";
import type { Ementa, Item } from "@/lib/tipos";
import { Cabecalho } from "@/components/ui";
import { FormEmenta } from "../form-ementa";

export default async function EditarEmenta({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ementa = await um<Ementa>("SELECT * FROM ementas WHERE id = ?", id);
  if (!ementa) notFound();
  const itens = await todos<Item>("SELECT * FROM itens ORDER BY titulo");
  const escolhidos = (await todos<{ item_id: string }>("SELECT item_id FROM ementas_itens WHERE ementa_id = ?", id)).map((x) => x.item_id);
  return (
    <>
      <Cabecalho titulo={`Editar · ${ementa.nome}`} />
      <FormEmenta ementa={ementa} itens={itens} escolhidos={escolhidos} />
    </>
  );
}
