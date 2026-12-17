import { todos } from "@/lib/db";
import type { Item } from "@/lib/tipos";
import { Cabecalho } from "@/components/ui";
import { FormEmenta } from "../form-ementa";

export default async function NovaEmenta() {
  const itens = await todos<Item>("SELECT * FROM itens ORDER BY titulo");
  return (
    <>
      <Cabecalho titulo="Nova ementa" />
      <FormEmenta itens={itens} />
    </>
  );
}
