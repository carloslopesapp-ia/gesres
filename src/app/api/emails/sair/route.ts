import { NextResponse, type NextRequest } from "next/server";
import { sairDosEmails } from "@/lib/emails-pref";

// Botão "Cancelar subscrição" do Gmail/Outlook (RFC 8058): pedido POST sem cliques extra.
export async function POST(req: NextRequest) {
  await sairDosEmails(req.nextUrl.searchParams.get("t"));
  return new NextResponse("OK", { status: 200 });
}

// Se alguém abrir este endereço no browser, mostra a página de confirmação.
export async function GET(req: NextRequest) {
  const t = req.nextUrl.searchParams.get("t") ?? "";
  return NextResponse.redirect(new URL(`/emails/sair?t=${encodeURIComponent(t)}`, req.url));
}
