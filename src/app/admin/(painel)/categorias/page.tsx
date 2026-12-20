import Link from "next/link";
import { apagarCategoria, guardarCategoria } from "@/app/admin/acoes";
import { todos } from "@/lib/db";
import { TIPOS, type Categoria } from "@/lib/tipos";
import { Botao, Cabecalho, Cartao } from "@/components/ui";

const input = "rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-salmao-400 focus:ring-4 focus:ring-salmao-100";

export default async function Categorias() {
  const lista = await todos<Categoria & { usos: number }>(
    "SELECT c.*, (SELECT COUNT(*) FROM itens WHERE categoria_id = c.id) AS usos FROM categorias c ORDER BY tipo, ordem, nome"
  );
  return (
    <>
      <Cabecalho titulo="🗂️ Categorias" subtitulo="Agrupam os pratos, bebidas e sobremesas no menu (ex.: Sashimi, Nigiri, Uramaki)." />
      <div className="space-y-8">
        {TIPOS.map((t) => {
          const doTipo = lista.filter((c) => c.tipo === t.valor);
          return (
            <section key={t.valor}>
              <h2 className="mb-3 text-lg font-bold">
                {t.icone} {t.plural}
              </h2>
              <div className="space-y-2">
                {doTipo.map((c) => (
                  <Cartao key={c.id} className="p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <form action={guardarCategoria} className="flex flex-1 flex-wrap items-center gap-3">
                        <input type="hidden" name="id" value={c.id} />
                        <input name="icone" defaultValue={c.icone} className={`${input} w-16 text-center`} aria-label="Ícone" />
                        <input name="nome" defaultValue={c.nome} required className={`${input} min-w-40 flex-1`} aria-label="Nome" />
                        <input name="ordem" type="number" defaultValue={c.ordem} className={`${input} w-20`} aria-label="Ordem" title="Ordem no menu" />
                        <Link href={`/admin/itens?tipo=${t.valor}&categoria=${c.id}`} className="text-xs font-semibold text-salmao-600">
                          {c.usos} itens →
                        </Link>
                        <Botao variante="secundario">Guardar</Botao>
                      </form>
                      <form action={apagarCategoria}>
                        <input type="hidden" name="id" value={c.id} />
                        <Botao variante="perigo">Apagar</Botao>
                      </form>
                    </div>
                  </Cartao>
                ))}
                <form action={guardarCategoria} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed border-zinc-200 p-3">
                  <input type="hidden" name="tipo" value={t.valor} />
                  <input name="icone" defaultValue={t.icone} className={`${input} w-16 text-center`} aria-label="Ícone" />
                  <input name="nome" required placeholder={`Nova categoria de ${t.plural.toLowerCase()}`} className={`${input} min-w-40 flex-1`} />
                  <input name="ordem" type="number" defaultValue={doTipo.length + 1} className={`${input} w-20`} aria-label="Ordem" />
                  <Botao>Adicionar</Botao>
                </form>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
