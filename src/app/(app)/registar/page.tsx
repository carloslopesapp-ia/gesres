import { redirect } from "next/navigation";
import { utilizadorAtual } from "@/lib/auth";
import { definicoesPontos } from "@/lib/consultas";
import { FormConta } from "@/components/app/form-conta";

export const metadata = { title: "Criar conta" };

export default async function Registar({ searchParams }: { searchParams: Promise<{ convite?: string }> }) {
  if (await utilizadorAtual()) redirect("/conta");
  const { convite } = await searchParams;
  const regras = await definicoesPontos();
  return (
    <div className="mx-auto max-w-sm pt-4">
      <h1 className="text-3xl font-extrabold tracking-tight">Junta-te ao clube ⭐</h1>
      <p className="mt-1 text-zinc-500">Ganha pontos a cada visita e acede a promoções exclusivas.</p>
      {convite && (
        <div className="mt-5 flex items-center gap-3 rounded-3xl bg-salmao-50 p-4">
          <span className="text-3xl">🎁</span>
          <p className="text-sm">
            Foste convidado! Ao registares-te recebes: <b>{regras.premio_amigo}</b>.
          </p>
        </div>
      )}
      <div className="mt-6">
        <FormConta modo="registar" convite={convite} />
      </div>
    </div>
  );
}
