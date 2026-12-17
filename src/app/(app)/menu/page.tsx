import { ementasVisiveis, itensVisiveis, tags } from "@/lib/consultas";
import { Menu } from "./menu";

export const metadata = { title: "Menu" };

export default async function PaginaMenu() {
  const [itens, todasTags, ementas] = await Promise.all([itensVisiveis(), tags(), ementasVisiveis()]);
  return <Menu itens={itens} tags={todasTags} ementas={ementas} />;
}
