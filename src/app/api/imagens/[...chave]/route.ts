import { cf } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const { chave } = await params;
  const objeto = await (await cf()).IMAGENS.get(chave.join("/"));
  if (!objeto) return new Response("Imagem não encontrada", { status: 404 });
  const headers = new Headers();
  objeto.writeHttpMetadata(headers);
  headers.set("etag", objeto.httpEtag);
  return new Response(objeto.body, { headers });
}
