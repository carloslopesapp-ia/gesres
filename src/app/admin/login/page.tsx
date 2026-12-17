import { redirect } from "next/navigation";
import { existeAdmin, utilizadorAtual } from "@/lib/auth";
import { FormLogin } from "./form-login";

export default async function Login() {
  const u = await utilizadorAtual();
  if (u?.papel === "admin") redirect("/admin");
  const primeiraVez = !(await existeAdmin());
  return (
    <main className="flex flex-1 items-center justify-center bg-gradient-to-br from-salmao-50 via-white to-white p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-salmao-500 text-3xl shadow-lg shadow-salmao-500/30">
            🍣
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Backoffice</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {primeiraVez ? "Cria a conta de administrador para começar." : "Entra para gerir o restaurante."}
          </p>
        </div>
        <FormLogin primeiraVez={primeiraVez} />
      </div>
    </main>
  );
}
