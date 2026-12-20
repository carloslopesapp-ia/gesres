import { notFound } from "next/navigation";
import { categorias as listaCategorias } from "@/lib/consultas";
import { todos, um } from "@/lib/db";
import type { Item, Tag } from "@/lib/tipos";
import { Cabecalho } from "@/components/ui";
import { FormItem } from "../form-item";

export default async function EditarItem({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await um<Item>("SELECT * FROM itens WHERE id = ?", id);
  if (!item) notFound();
  const tags = await todos<Tag>("SELECT * FROM tags ORDER BY nome");
  const categorias = await listaCategorias();
  const tagsItem = (await todos<{ tag_id: string }>("SELECT tag_id FROM itens_tags WHERE item_id = ?", id)).map((t) => t.tag_id);
  return (
    <>
      <Cabecalho titulo={`Editar · ${item.titulo}`} />
      <FormItem item={item} tipo={item.tipo} tags={tags} categorias={categorias} tagsItem={tagsItem} />
    </>
  );
}
