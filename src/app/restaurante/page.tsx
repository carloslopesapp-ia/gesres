import type { Metadata } from "next";
import QRCode from "qrcode";
import { definicoesPontos, itensVisiveis, promocoesAtivas, restaurante } from "@/lib/consultas";
import { origem } from "@/lib/origem";
import { euros } from "@/lib/tipos";
import { Imagem } from "@/components/imagem";
import { Instalar } from "@/components/site/instalar";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const r = await restaurante();
  return {
    title: `${r.nome} · ${r.slogan ?? "Sushi"}`,
    description: `${r.nome}: menu, promoções e cartão de pontos. Instala a app e junta pontos a cada visita.`,
  };
}

export default async function PaginaRestaurante() {
  const [r, itens, promos, pontos, base] = await Promise.all([
    restaurante(),
    itensVisiveis(),
    promocoesAtivas(),
    definicoesPontos(),
    origem(),
  ]);
  const favoritos = (itens.filter((i) => i.destaque).length ? itens.filter((i) => i.destaque) : itens).slice(0, 3);
  const linkInstalar = `${base}/restaurante?instalar=1`;
  const qr = await QRCode.toString(linkInstalar, { type: "svg", margin: 0, color: { dark: "#14141f", light: "#ffffff" } });
  const mapa = r.mapa_url ?? (r.morada ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.morada)}` : null);
  const tel = r.telefone?.replace(/\s/g, "");

  return (
    <div className="min-h-screen bg-white">
      {/* Guarda o pedido de instalação do Android mesmo que chegue antes do React arrancar */}
      <script
        dangerouslySetInnerHTML={{
          __html: "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__pedidoInstalacao=e;});",
        }}
      />
      {/* Topo */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-salmao-500 text-xl shadow-md shadow-salmao-500/30">🍣</span>
          <span className="text-lg font-extrabold tracking-tight">{r.nome}</span>
        </div>
        {tel && (
          <a href={`tel:${tel}`} className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-bold">
            📞 Reservar
          </a>
        )}
      </header>

      {/* Destaque + instalação */}
      <section className="mx-auto max-w-5xl px-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-salmao-500 via-salmao-400 to-orange-300 p-7 text-white md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:p-12">
          <span className="pointer-events-none absolute -right-8 -top-10 text-[11rem] opacity-20">🍣</span>
          <div className="relative">
            <p className="text-sm font-semibold opacity-90">Restaurante de sushi · {r.morada?.split(",").pop()?.trim() ?? ""}</p>
            <h1 className="mt-2 max-w-md text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">{r.slogan ?? r.nome}</h1>
            <p className="mt-3 max-w-md text-white/90">
              Vê o menu, recebe as promoções primeiro e junta pontos a cada visita. Tudo na nossa app, sem passar pela loja de apps.
            </p>
          </div>
          <div className="relative mt-6 md:mt-0">
            <Instalar qrSvg={qr} nome={r.nome} />
          </div>
        </div>
      </section>

      {/* Porquê a app */}
      <section className="mx-auto mt-10 grid max-w-5xl gap-3 px-5 sm:grid-cols-3">
        {[
          { i: "⭐", t: "Cartão de pontos", d: `${pontos.pontos_para_resgate} pontos = ${euros(pontos.valor_resgate_eur)} de desconto.` },
          { i: "🎁", t: "Convida amigos", d: `Ganhas ${pontos.pontos_quem_convida} pontos. O teu amigo: ${pontos.premio_amigo.toLowerCase()}.` },
          { i: "🔔", t: "Promoções primeiro", d: promos.length ? `${promos.length} promoç${promos.length === 1 ? "ão ativa" : "ões ativas"} agora.` : "Avisamos-te das novidades." },
        ].map((b) => (
          <div key={b.t} className="rounded-3xl bg-zinc-50 p-5">
            <span className="text-3xl">{b.i}</span>
            <p className="mt-2 font-bold">{b.t}</p>
            <p className="text-sm text-zinc-600">{b.d}</p>
          </div>
        ))}
      </section>

      {/* Favoritos */}
      {favoritos.length > 0 && (
        <section className="mx-auto mt-10 max-w-5xl px-5">
          <h2 className="text-2xl font-extrabold tracking-tight">Os favoritos 🔥</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {favoritos.map((i) => (
              <div key={i.id} className="overflow-hidden rounded-3xl border border-zinc-100 bg-white shadow-sm">
                <Imagem src={i.imagem_url} alt={i.titulo} className="h-40 w-full" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold">{i.titulo}</p>
                    <p className="font-extrabold text-salmao-600">{euros(i.preco)}</p>
                  </div>
                  {i.descricao && <p className="mt-1 text-sm text-zinc-500">{i.descricao}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Onde estamos */}
      <section className="mx-auto mt-10 max-w-5xl px-5">
        <h2 className="text-2xl font-extrabold tracking-tight">Visita-nos</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {r.morada && (
            <Linha icone="📍" rotulo="Morada" valor={r.morada} href={mapa} />
          )}
          {r.horario && <Linha icone="🕒" rotulo="Horário" valor={r.horario} />}
          {r.telefone && <Linha icone="📞" rotulo="Telefone" valor={r.telefone} href={`tel:${tel}`} />}
          {r.email && <Linha icone="✉️" rotulo="Email" valor={r.email} href={`mailto:${r.email}`} />}
          {r.instagram && (
            <Linha icone="📸" rotulo="Instagram" valor={r.instagram} href={`https://instagram.com/${r.instagram.replace("@", "")}`} />
          )}
        </div>
      </section>

      <footer className="mx-auto mt-12 max-w-5xl px-5 pb-10 text-center text-sm text-zinc-400">
        © {new Date().getFullYear()} {r.nome}
      </footer>
    </div>
  );
}

function Linha({ icone, rotulo, valor, href }: { icone: string; rotulo: string; valor: string; href?: string | null }) {
  const conteudo = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-sm">{icone}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-zinc-400">{rotulo}</p>
        <p className="font-semibold">{valor}</p>
      </div>
      {href && <span className="text-salmao-600">→</span>}
    </>
  );
  const cls = "flex items-center gap-4 rounded-3xl bg-zinc-50 p-3";
  return href ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`${cls} transition hover:bg-zinc-100`}>
      {conteudo}
    </a>
  ) : (
    <div className={cls}>{conteudo}</div>
  );
}
