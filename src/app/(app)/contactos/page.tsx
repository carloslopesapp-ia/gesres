import { restaurante } from "@/lib/consultas";

export const metadata = { title: "Contactos" };

export default async function Contactos() {
  const r = await restaurante();
  const mapa = r.mapa_url ?? (r.morada ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.morada)}` : null);
  const linhas = [
    r.morada && { icone: "📍", rotulo: "Morada", valor: r.morada, href: mapa },
    r.horario && { icone: "🕒", rotulo: "Horário", valor: r.horario },
    r.telefone && { icone: "📞", rotulo: "Telefone", valor: r.telefone, href: `tel:${r.telefone.replace(/\s/g, "")}` },
    r.email && { icone: "✉️", rotulo: "Email", valor: r.email, href: `mailto:${r.email}` },
    r.instagram && { icone: "📸", rotulo: "Instagram", valor: r.instagram, href: `https://instagram.com/${r.instagram.replace("@", "")}` },
  ].filter(Boolean) as { icone: string; rotulo: string; valor: string; href?: string | null }[];
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Contactos</h1>
      <p className="mt-1 text-zinc-500">Estamos à tua espera no {r.nome}.</p>
      <div className="mt-5 space-y-3">
        {linhas.map((l) => {
          const conteudo = (
            <>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl shadow-sm">{l.icone}</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-zinc-400">{l.rotulo}</p>
                <p className="font-semibold">{l.valor}</p>
              </div>
              {l.href && <span className="text-salmao-600">→</span>}
            </>
          );
          return l.href ? (
            <a key={l.rotulo} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex items-center gap-4 rounded-3xl bg-zinc-50 p-3 transition hover:bg-zinc-100">
              {conteudo}
            </a>
          ) : (
            <div key={l.rotulo} className="flex items-center gap-4 rounded-3xl bg-zinc-50 p-3">
              {conteudo}
            </div>
          );
        })}
      </div>
      {r.telefone && (
        <a href={`tel:${r.telefone.replace(/\s/g, "")}`} className="mt-6 block rounded-full bg-salmao-500 py-3.5 text-center font-bold text-white shadow-lg shadow-salmao-500/30">
          📞 Ligar para reservar
        </a>
      )}
    </>
  );
}
