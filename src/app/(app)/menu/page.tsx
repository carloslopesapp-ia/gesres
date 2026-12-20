import { categorias, ementasVisiveis, itensVisiveis, tags } from "@/lib/consultas";
import { Menu } from "./menu";

export const metadata = { title: "Menu" };

export default async function PaginaMenu() {
  const [itens, todasTags, ementas, cats] = await Promise.all([itensVisiveis(), tags(), ementasVisiveis(), categorias()]);
  return <Menu itens={itens} tags={todasTags} ementas={ementas} categorias={cats} />;
}
