import Link from "next/link";
import { apagarNovidade, guardarNovidade } from "@/app/admin/acoes";
import type { Novidade } from "@/lib/tipos";
import { AreaTexto, BarraAcoes, Botao, Campo, CampoImagem, Cartao, Interruptor } from "@/components/ui";

export function FormNovidade({ novidade }: { novidade?: Novidade }) {
  return (
    <Cartao>
      <form action={guardarNovidade} className="space-y-5">
        {novidade && <input type="hidden" name="id" value={novidade.id} />}
        <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
          <Campo rotulo="Título" name="titulo" required defaultValue={novidade?.titulo} />
          <Campo rotulo="Data" name="publicado_em" type="date" defaultValue={novidade?.publicado_em ?? new Date().toISOString().slice(0, 10)} />
        </div>
        <AreaTexto rotulo="Texto" name="conteudo" rows={6} defaultValue={novidade?.conteudo ?? ""} />
        <CampoImagem atual={novidade?.imagem_url} />
        <Interruptor rotulo="Visível na app" name="ativo" defaultChecked={novidade ? !!novidade.ativo : true} />
        <BarraAcoes>
          <Botao>Publicar</Botao>
          <Link href="/admin/novidades" className="text-sm font-semibold text-zinc-500 hover:text-zinc-800">
            Cancelar
          </Link>
        </BarraAcoes>
      </form>
      {novidade && (
        <form action={apagarNovidade} className="mt-4 flex justify-end">
          <input type="hidden" name="id" value={novidade.id} />
          <Botao variante="perigo">Apagar</Botao>
        </form>
      )}
    </Cartao>
  );
}
