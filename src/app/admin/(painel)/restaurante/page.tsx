import { guardarRestaurante } from "@/app/admin/acoes";
import { um } from "@/lib/db";
import type { Restaurante } from "@/lib/tipos";
import { BarraAcoes, Botao, Cabecalho, Campo, Cartao } from "@/components/ui";

export default async function DadosRestaurante({ searchParams }: { searchParams: Promise<{ guardado?: string }> }) {
  const { guardado } = await searchParams;
  const r = (await um<Restaurante>("SELECT * FROM restaurante WHERE id = 1"))!;
  return (
    <>
      <Cabecalho titulo="📍 Restaurante" subtitulo="Contactos e informação que aparecem na app." />
      {guardado && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">✓ Alterações guardadas</p>}
      <Cartao>
        <form action={guardarRestaurante} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo rotulo="Nome" name="nome" required defaultValue={r.nome} />
            <Campo rotulo="Slogan" name="slogan" defaultValue={r.slogan ?? ""} />
            <Campo rotulo="Telefone" name="telefone" type="tel" defaultValue={r.telefone ?? ""} />
            <Campo rotulo="Email" name="email" type="email" defaultValue={r.email ?? ""} />
            <Campo rotulo="Instagram" name="instagram" defaultValue={r.instagram ?? ""} placeholder="@restaurante" />
            <Campo rotulo="Horário" name="horario" defaultValue={r.horario ?? ""} placeholder="Ter a Dom · 12h–15h e 19h–23h" />
          </div>
          <Campo rotulo="Morada" name="morada" defaultValue={r.morada ?? ""} />
          <Campo rotulo="Link do Google Maps" name="mapa_url" type="url" defaultValue={r.mapa_url ?? ""} />
          <BarraAcoes>
            <Botao>Guardar</Botao>
          </BarraAcoes>
        </form>
      </Cartao>
    </>
  );
}
