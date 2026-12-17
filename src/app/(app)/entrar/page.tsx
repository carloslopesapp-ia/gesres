import { redirect } from "next/navigation";
import { utilizadorAtual } from "@/lib/auth";
import { FormConta } from "@/components/app/form-conta";

export const metadata = { title: "Entrar" };

export default async function Entrar() {
  if (await utilizadorAtual()) redirect("/conta");
  return (
    <div className="mx-auto max-w-sm pt-2">
      <h1 className="text-3xl font-extrabold tracking-tight">Bem-vindo de volta 👋</h1>
      <p className="mt-1 text-zinc-500">Entra para veres os teus pontos.</p>
      <div className="mt-6">
        <FormConta modo="entrar" />
      </div>
    </div>
  );
}
