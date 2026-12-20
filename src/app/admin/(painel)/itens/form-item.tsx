import Link from "next/link";
import { apagarItem, guardarItem } from "@/app/admin/acoes";
import { TIPOS, type Categoria, type Item, type Tag, type TipoItem } from "@/lib/tipos";
import { AreaTexto, BarraAcoes, Botao, Campo, CampoImagem, Cartao, Interruptor } from "@/components/ui";

export function FormItem({ item, tipo, tags, categorias, tagsItem = [] }: { item?: Item; tipo: TipoItem; tags: Tag[]; categorias: Categoria[]; tagsItem?: string[] }) {
  return (
    <Cartao>
      <form action={guardarItem} className="space-y-5">
        {item && <input type="hidden" name="id" value={item.id} />}
        <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
          <Campo rotulo="Título" name="titulo" required defaultValue={item?.titulo} placeholder="Ex.: Sashimi de Salmão" />
          <Campo rotulo="Preço (€)" name="preco" type="number" step="0.01" min="0" required defaultValue={item?.preco} placeholder="0,00" />
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700">Tipo</span>
          <div className="flex flex-wrap gap-2">
            {TIPOS.map((t) => (
              <label key={t.valor} className="cursor-pointer">
                <input type="radio" name="tipo" value={t.valor} defaultChecked={(item?.tipo ?? tipo) === t.valor} className="peer sr-only" />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium transition peer-checked:border-salmao-500 peer-checked:bg-salmao-50 peer-checked:text-salmao-700">
                  {t.icone} {t.singular}
                </span>
              </label>
            ))}
          </div>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700">Categoria</span>
          <select
            name="categoria_id"
            defaultValue={item?.categoria_id ?? ""}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100 sm:w-80"
          >
            <option value="">— Sem categoria —</option>
            {TIPOS.map((t) => (
              <optgroup key={t.valor} label={`${t.icone} ${t.plural}`}>
                {categorias
                  .filter((c) => c.tipo === t.valor)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.icone} {c.nome}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <span className="mt-1 block text-xs text-zinc-500">
            A categoria tem de ser do mesmo tipo. <Link href="/admin/categorias" className="font-semibold text-salmao-600">Gerir categorias</Link>
          </span>
        </label>
        <AreaTexto rotulo="Descrição" name="descricao" defaultValue={item?.descricao ?? ""} placeholder="O que leva, quantas peças, etc." />
        <CampoImagem atual={item?.imagem_url} />
        <div>
          <span className="mb-1.5 block text-sm font-medium text-zinc-700">Restrições alimentares</span>
          {tags.length === 0 ? (
            <p className="text-sm text-zinc-500">
              Ainda não há tags. <Link href="/admin/tags" className="font-semibold text-salmao-600">Criar tags</Link>
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <label key={t.id} className="cursor-pointer">
                  <input type="checkbox" name="tags" value={t.id} defaultChecked={tagsItem.includes(t.id)} className="peer sr-only" />
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-transparent bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-600 transition peer-checked:border-current peer-checked:bg-white"
                    style={{ color: t.cor }}
                  >
                    {t.icone} <span className="text-zinc-700">{t.nome}</span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-6">
          <Interruptor rotulo="Visível na app" name="ativo" defaultChecked={item ? !!item.ativo : true} />
          <Interruptor rotulo="Em destaque" name="destaque" defaultChecked={!!item?.destaque} />
        </div>
        <BarraAcoes>
          <Botao>Guardar</Botao>
          <Link href={`/admin/itens?tipo=${item?.tipo ?? tipo}`} className="text-sm font-semibold text-zinc-500 hover:text-zinc-800">
            Cancelar
          </Link>
        </BarraAcoes>
      </form>
      {item && (
        <form action={apagarItem} className="mt-4 flex justify-end">
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="tipo" value={item.tipo} />
          <Botao variante="perigo">Apagar</Botao>
        </form>
      )}
    </Cartao>
  );
}
