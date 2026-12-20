import { categorias as listaCategorias } from "@/lib/consultas";
import { todos } from "@/lib/db";
import { TIPOS, type Tag, type TipoItem } from "@/lib/tipos";
import { Cabecalho } from "@/components/ui";
import { FormItem } from "../form-item";

export default async function NovoItem({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const { tipo: t } = await searchParams;
  const info = TIPOS.find((x) => x.valor === t) ?? TIPOS[0];
  const tags = await todos<Tag>("SELECT * FROM tags ORDER BY nome");
  const categorias = await listaCategorias();
  return (
    <>
      <Cabecalho titulo={info.novo} />
      <FormItem tipo={info.valor as TipoItem} tags={tags} categorias={categorias} />
    </>
  );
}
