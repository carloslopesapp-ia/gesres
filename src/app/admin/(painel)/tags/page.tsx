import { apagarTag, guardarTag } from "@/app/admin/acoes";
import { todos } from "@/lib/db";
import type { Tag } from "@/lib/tipos";
import { Botao, Cabecalho, Cartao, Etiqueta } from "@/components/ui";

const input = "rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100";

export default async function Tags() {
  const tags = await todos<Tag & { usos: number }>(
    "SELECT t.*, (SELECT COUNT(*) FROM itens_tags WHERE tag_id = t.id) AS usos FROM tags t ORDER BY nome"
  );
  return (
    <>
      <Cabecalho titulo="🏷️ Restrições alimentares" subtitulo="Tags que aparecem nos pratos para ajudar o cliente a escolher." />
      <Cartao className="mb-6">
        <p className="mb-3 text-sm font-semibold">Nova tag</p>
        <form action={guardarTag} className="flex flex-wrap items-center gap-3">
          <input name="icone" defaultValue="🏷️" className={`${input} w-16 text-center`} aria-label="Ícone" />
          <input name="nome" required placeholder="Ex.: Sem lactose" className={`${input} min-w-40 flex-1`} />
          <input name="cor" type="color" defaultValue="#ff6b47" className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200" aria-label="Cor" />
          <Botao>Adicionar</Botao>
        </form>
      </Cartao>
      <div className="space-y-3">
        {tags.map((t) => (
          <Cartao key={t.id} className="p-3">
            <div className="flex flex-wrap items-center gap-3">
              <form action={guardarTag} className="flex flex-1 flex-wrap items-center gap-3">
                <input type="hidden" name="id" value={t.id} />
                <input name="icone" defaultValue={t.icone} className={`${input} w-16 text-center`} aria-label="Ícone" />
                <input name="nome" defaultValue={t.nome} required className={`${input} min-w-40 flex-1`} aria-label="Nome" />
                <input name="cor" type="color" defaultValue={t.cor} className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200" aria-label="Cor" />
                <Etiqueta cor={t.cor}>
                  {t.icone} {t.nome}
                </Etiqueta>
                <span className="text-xs text-zinc-400">{t.usos} itens</span>
                <Botao variante="secundario">Guardar</Botao>
              </form>
              <form action={apagarTag}>
                <input type="hidden" name="id" value={t.id} />
                <Botao variante="perigo">Apagar</Botao>
              </form>
            </div>
          </Cartao>
        ))}
      </div>
    </>
  );
}
