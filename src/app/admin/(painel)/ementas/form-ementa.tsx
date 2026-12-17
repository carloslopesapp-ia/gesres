import Link from "next/link";
import { apagarEmenta, guardarEmenta } from "@/app/admin/acoes";
import { euros, TIPOS, type Ementa, type Item } from "@/lib/tipos";
import { AreaTexto, BarraAcoes, Botao, Campo, CampoImagem, Cartao, Imagem, Interruptor } from "@/components/ui";

export function FormEmenta({ ementa, itens, escolhidos = [] }: { ementa?: Ementa; itens: Item[]; escolhidos?: string[] }) {
  return (
    <Cartao>
      <form action={guardarEmenta} className="space-y-5">
        {ementa && <input type="hidden" name="id" value={ementa.id} />}
        <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
          <Campo rotulo="Nome da ementa" name="nome" required defaultValue={ementa?.nome} placeholder="Ex.: Menu Almoço" />
          <Campo rotulo="Preço (€)" name="preco" type="number" step="0.01" min="0" defaultValue={ementa?.preco ?? ""} />
        </div>
        <AreaTexto rotulo="Descrição" name="descricao" defaultValue={ementa?.descricao ?? ""} placeholder="Ex.: Prato + bebida + sobremesa" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Disponível a partir de" name="data_inicio" type="date" defaultValue={ementa?.data_inicio ?? ""} />
          <Campo rotulo="Disponível até" name="data_fim" type="date" defaultValue={ementa?.data_fim ?? ""} />
        </div>
        <CampoImagem atual={ementa?.imagem_url} />
        <div>
          <span className="mb-2 block text-sm font-medium text-zinc-700">O que inclui</span>
          {itens.length === 0 && (
            <p className="text-sm text-zinc-500">Cria primeiro alguns pratos, bebidas ou sobremesas.</p>
          )}
          <div className="space-y-5">
            {TIPOS.map((t) => {
              const doTipo = itens.filter((i) => i.tipo === t.valor);
              if (doTipo.length === 0) return null;
              return (
                <div key={t.valor}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                    {t.icone} {t.plural}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {doTipo.map((i) => (
                      <label key={i.id} className="cursor-pointer">
                        <input type="checkbox" name="itens" value={i.id} defaultChecked={escolhidos.includes(i.id)} className="peer sr-only" />
                        <span className="flex items-center gap-3 rounded-xl border-2 border-zinc-100 p-2 transition peer-checked:border-salmao-500 peer-checked:bg-salmao-50">
                          <Imagem src={i.imagem_url} alt={i.titulo} className="h-10 w-10 rounded-lg" />
                          <span className="flex-1 text-sm font-medium">{i.titulo}</span>
                          <span className="text-xs text-zinc-500">{euros(i.preco)}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <Interruptor rotulo="Visível na app" name="ativo" defaultChecked={ementa ? !!ementa.ativo : true} />
        <BarraAcoes>
          <Botao>Guardar ementa</Botao>
          <Link href="/admin/ementas" className="text-sm font-semibold text-zinc-500 hover:text-zinc-800">
            Cancelar
          </Link>
        </BarraAcoes>
      </form>
      {ementa && (
        <form action={apagarEmenta} className="mt-4 flex justify-end">
          <input type="hidden" name="id" value={ementa.id} />
          <Botao variante="perigo">Apagar</Botao>
        </form>
      )}
    </Cartao>
  );
}
