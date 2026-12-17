import { novidadesVisiveis } from "@/lib/consultas";
import { CartaoNovidade } from "@/components/app/cartoes";

export const metadata = { title: "Novidades" };

export default async function Novidades() {
  const novidades = await novidadesVisiveis();
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Novidades</h1>
      <div className="mt-5 space-y-3">
        {novidades.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Ainda não há novidades.</p>
        ) : (
          novidades.map((n) => <CartaoNovidade key={n.id} novidade={n} />)
        )}
      </div>
    </>
  );
}
