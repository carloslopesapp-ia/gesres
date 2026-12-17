import { guardarPontos } from "@/app/admin/acoes";
import { um } from "@/lib/db";
import { euros, type DefinicoesPontos } from "@/lib/tipos";
import { BarraAcoes, Botao, Cabecalho, Campo, Cartao } from "@/components/ui";

export default async function Pontos({ searchParams }: { searchParams: Promise<{ guardado?: string }> }) {
  const { guardado } = await searchParams;
  const d = (await um<DefinicoesPontos>("SELECT * FROM definicoes_pontos WHERE id = 1"))!;
  const gastoParaDesconto = d.pontos_para_resgate / (d.pontos_por_euro || 1);
  return (
    <>
      <Cabecalho titulo="⭐ Cartão de pontos" subtitulo="Define quanto vale cada ponto e o prémio das recomendações." />
      {guardado && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">✓ Regras atualizadas</p>}
      <Cartao className="mb-6 bg-gradient-to-r from-tinta to-zinc-800 text-white">
        <p className="text-sm opacity-70">Como funciona hoje</p>
        <p className="mt-2 text-lg font-semibold">
          Cada 1 € gasto = {d.pontos_por_euro} ponto(s). Com {d.pontos_para_resgate} pontos o cliente desconta {euros(d.valor_resgate_eur)}.
        </p>
        <p className="mt-1 text-sm opacity-70">
          Ou seja: ao gastar {euros(gastoParaDesconto)} ganha {euros(d.valor_resgate_eur)} de desconto (
          {((d.valor_resgate_eur / gastoParaDesconto) * 100).toFixed(1)}% de retorno).
        </p>
      </Cartao>
      <Cartao>
        <form action={guardarPontos} className="space-y-6">
          <div>
            <p className="mb-3 font-semibold">Acumular e descontar</p>
            <div className="grid gap-5 sm:grid-cols-3">
              <Campo rotulo="Pontos por cada 1 €" name="pontos_por_euro" type="number" step="0.1" min="0" defaultValue={d.pontos_por_euro} />
              <Campo rotulo="Pontos para descontar" name="pontos_para_resgate" type="number" min="1" defaultValue={d.pontos_para_resgate} />
              <Campo rotulo="Valor do desconto (€)" name="valor_resgate_eur" type="number" step="0.01" min="0" defaultValue={d.valor_resgate_eur} />
            </div>
          </div>
          <div>
            <p className="mb-3 font-semibold">Recomendar a um amigo</p>
            <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
              <Campo rotulo="Pontos para quem recomenda" name="pontos_quem_convida" type="number" min="0" defaultValue={d.pontos_quem_convida} />
              <Campo rotulo="Prémio para o amigo" name="premio_amigo" defaultValue={d.premio_amigo} />
            </div>
          </div>
          <BarraAcoes>
            <Botao>Guardar regras</Botao>
          </BarraAcoes>
        </form>
      </Cartao>
    </>
  );
}
