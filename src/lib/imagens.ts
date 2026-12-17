import { cf, novoId } from "./db";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/**
 * Guarda a imagem enviada num formulário no R2 e devolve o URL público
 * (servido por /api/imagens/...). Se não vier ficheiro, devolve `atual`.
 */
export async function guardarImagem(form: FormData, pasta: string, atual: string | null = null) {
  if (form.get("remover_imagem") === "on") atual = null;
  const ficheiro = form.get("imagem");
  if (!(ficheiro instanceof File) || ficheiro.size === 0) return atual;
  if (!TIPOS_PERMITIDOS.includes(ficheiro.type)) throw new Error("Formato de imagem não suportado");
  const ext = ficheiro.type.split("/")[1].replace("jpeg", "jpg");
  const chave = `${pasta}/${novoId()}.${ext}`;
  await (await cf()).IMAGENS.put(chave, await ficheiro.arrayBuffer(), {
    httpMetadata: { contentType: ficheiro.type, cacheControl: "public, max-age=31536000, immutable" },
  });
  return `/api/imagens/${chave}`;
}
