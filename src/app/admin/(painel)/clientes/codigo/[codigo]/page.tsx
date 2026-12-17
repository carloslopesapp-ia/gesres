import { notFound, redirect } from "next/navigation";
import { um } from "@/lib/db";

// Destino do QR code do cartão do cliente: abre a ficha do cliente.
export default async function PorCodigo({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const c = await um<{ id: string }>("SELECT id FROM utilizadores WHERE codigo_convite = ?", codigo.toUpperCase());
  if (!c) notFound();
  redirect(`/admin/clientes/${c.id}`);
}
