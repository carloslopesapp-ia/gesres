import Link from "next/link";
import { apagarPromocao, guardarPromocao } from "@/app/admin/acoes";
import type { Promocao } from "@/lib/tipos";
import { AreaTexto, BarraAcoes, Botao, Campo, CampoImagem, Cartao, Interruptor } from "@/components/ui";

export function FormPromocao({ promo }: { promo?: Promocao }) {
  return (
    <Cartao>
      <form action={guardarPromocao} className="space-y-5">
        {promo && <input type="hidden" name="id" value={promo.id} />}
        <Campo rotulo="Título" name="titulo" required defaultValue={promo?.titulo} placeholder="Ex.: Combo 2 pessoas" />
        <AreaTexto rotulo="Descrição" name="descricao" defaultValue={promo?.descricao ?? ""} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Preço normal (€)" name="preco_original" type="number" step="0.01" min="0" defaultValue={promo?.preco_original ?? ""} />
          <Campo rotulo="Preço em promoção (€)" name="preco_promocional" type="number" step="0.01" min="0" defaultValue={promo?.preco_promocional ?? ""} />
          <Campo rotulo="Início" name="data_inicio" type="date" defaultValue={promo?.data_inicio ?? ""} />
          <Campo rotulo="Fim" name="data_fim" type="date" defaultValue={promo?.data_fim ?? ""} />
        </div>
        <CampoImagem atual={promo?.imagem_url} />
        <div className="flex flex-wrap gap-6">
          <Interruptor rotulo="Visível na app" name="ativo" defaultChecked={promo ? !!promo.ativo : true} />
          <Interruptor rotulo="Só para clientes registados" name="so_registados" defaultChecked={promo ? !!promo.so_registados : true} />
        </div>
        <BarraAcoes>
          <Botao>Guardar promoção</Botao>
          <Link href="/admin/promocoes" className="text-sm font-semibold text-zinc-500 hover:text-zinc-800">
            Cancelar
          </Link>
        </BarraAcoes>
      </form>
      {promo && (
        <form action={apagarPromocao} className="mt-4 flex justify-end">
          <input type="hidden" name="id" value={promo.id} />
          <Botao variante="perigo">Apagar</Botao>
        </form>
      )}
    </Cartao>
  );
}
