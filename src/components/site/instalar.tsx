"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Evento do Chrome/Edge/Samsung que permite abrir a janela nativa de instalação. */
type PedidoInstalacao = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

declare global {
  interface Window {
    __pedidoInstalacao?: PedidoInstalacao | null;
  }
}

type Dispositivo = {
  so: "ios" | "android" | "computador";
  ipad: boolean;
  navegador: "safari" | "chrome" | "samsung" | "firefox" | "edge" | "outro";
  dentroDeApp: boolean; // Instagram, Facebook, WhatsApp, etc.
  versaoSafari: number;
  instalada: boolean;
};

function detetar(): Dispositivo {
  const ua = navigator.userAgent;
  const ipad = /iPad/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const ios = /iPhone|iPod/.test(ua) || ipad;
  const android = /Android/i.test(ua);
  const navegador: Dispositivo["navegador"] = /SamsungBrowser/.test(ua)
    ? "samsung"
    : /CriOS/.test(ua)
      ? "chrome"
      : /FxiOS|Firefox/.test(ua)
        ? "firefox"
        : /EdgiOS|EdgA|Edg\//.test(ua)
          ? "edge"
          : ios && /Safari/.test(ua) && /Version\//.test(ua)
            ? "safari"
            : /Chrome/.test(ua)
              ? "chrome"
              : "outro";
  const dentroDeApp =
    /FBAN|FBAV|FB_IAB|Instagram|LinkedInApp|Line\/|Snapchat|TikTok|musical_ly|Twitter|MicroMessenger|GSA\//.test(ua) ||
    (android && /; wv\)/.test(ua)) ||
    (ios && !/Safari/.test(ua)); // WebViews no iOS não dizem "Safari"
  const versaoSafari = Number(ua.match(/Version\/(\d+)/)?.[1] ?? 0);
  const instalada =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return { so: ios ? "ios" : android ? "android" : "computador", ipad, navegador, dentroDeApp, versaoSafari, instalada };
}

export function Instalar({ qrSvg, nome }: { qrSvg: string; nome: string }) {
  const [d, setD] = useState<Dispositivo | null>(null);
  const [pedido, setPedido] = useState<PedidoInstalacao | null>(null);
  const [folha, setFolha] = useState(false);
  const [feito, setFeito] = useState(false);

  useEffect(() => {
    const info = detetar();
    const arranque = setTimeout(() => {
      setD(info);
      if (window.__pedidoInstalacao) setPedido(window.__pedidoInstalacao);
    }, 0);
    const aoPedido = (e: Event) => {
      e.preventDefault();
      window.__pedidoInstalacao = e as PedidoInstalacao;
      setPedido(e as PedidoInstalacao);
    };
    const aoInstalar = () => {
      setFeito(true);
      setFolha(false);
      localStorage.setItem("app-instalada", "1");
    };
    window.addEventListener("beforeinstallprompt", aoPedido);
    window.addEventListener("appinstalled", aoInstalar);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

    // Chegou pelo QR code: começa logo o processo
    const veioDoQr = new URLSearchParams(location.search).has("instalar");
    if (veioDoQr && info.so !== "computador" && !info.instalada) {
      if (info.so === "android" && info.dentroDeApp) abrirNoChrome();
      else setTimeout(() => setFolha(true), info.so === "android" ? 900 : 400);
    }
    return () => {
      clearTimeout(arranque);
      window.removeEventListener("beforeinstallprompt", aoPedido);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  async function instalarAgora() {
    if (!pedido) return setFolha(true);
    await pedido.prompt();
    const { outcome } = await pedido.userChoice;
    window.__pedidoInstalacao = null;
    setPedido(null);
    if (outcome === "accepted") {
      setFeito(true);
      setFolha(false);
    } else setFolha(true); // desistiu da janela nativa: mostra o caminho manual
  }

  function carregarBotao() {
    if (!d) return;
    if (d.so === "android" && d.dentroDeApp) return abrirNoChrome();
    if (pedido) return instalarAgora();
    setFolha(true);
  }

  // Já está a usar a app instalada
  if (d?.instalada || feito)
    return (
      <div className="rounded-3xl bg-white p-5 text-center text-tinta shadow-xl md:w-72">
        <p className="text-3xl">🎉</p>
        <p className="mt-1 font-extrabold">{feito ? "App instalada!" : "Já tens a app"}</p>
        <p className="text-sm text-zinc-500">{feito ? "Procura o ícone 🍣 no ecrã principal." : "Bom apetite!"}</p>
        <Link href="/" className="mt-3 block rounded-full bg-salmao-500 py-3 font-bold text-white">
          Abrir a app
        </Link>
      </div>
    );

  const computador = d ? d.so === "computador" : null;

  return (
    <>
      {/* Telemóvel: botão. Antes de saber o dispositivo, o tamanho do ecrã decide. */}
      <div className={computador === null ? "md:hidden" : computador ? "hidden" : ""}>
        <button
          onClick={carregarBotao}
          className="w-full rounded-full bg-white px-8 py-4 text-lg font-extrabold text-salmao-600 shadow-xl shadow-salmao-700/20 transition active:scale-[.97]"
        >
          📲 Instalar a APP
        </button>
        <p className="mt-2 text-center text-xs font-semibold text-white/90">Grátis · Sem loja de apps · Em 2 toques</p>
      </div>

      {/* Computador: QR code */}
      <div className={computador === null ? "hidden md:block" : computador ? "" : "hidden"}>
        <div className="w-64 rounded-3xl bg-white p-5 text-center text-tinta shadow-xl">
          <div className="mx-auto w-44 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <p className="mt-3 font-extrabold">Instala no telemóvel</p>
          <p className="text-sm text-zinc-500">Aponta a câmara para o código e segue o passo no ecrã.</p>
          {pedido && (
            <button onClick={instalarAgora} className="mt-3 text-sm font-bold text-salmao-600 underline">
              ou instalar neste computador
            </button>
          )}
        </div>
      </div>

      {folha && d && <FolhaInstalacao d={d} nome={nome} temPedido={!!pedido} instalar={instalarAgora} fechar={() => setFolha(false)} />}
    </>
  );
}

function abrirNoChrome() {
  const { host, pathname, search } = location;
  location.href = `intent://${host}${pathname}${search || "?instalar=1"}#Intent;scheme=https;package=com.android.chrome;end`;
}

/* ---------- Folha de instalação (passos guiados) ---------- */

function FolhaInstalacao({
  d,
  nome,
  temPedido,
  instalar,
  fechar,
}: {
  d: Dispositivo;
  nome: string;
  temPedido: boolean;
  instalar: () => void;
  fechar: () => void;
}) {
  const [copiado, setCopiado] = useState(false);
  const link = `${location.origin}${location.pathname}?instalar=1`;
  async function copiar() {
    await navigator.clipboard?.writeText(link).catch(() => {});
    setCopiado(true);
  }

  let titulo = `Instalar ${nome}`;
  let passos: Passo[] = [];
  let acao: React.ReactNode = null;
  let seta: "baixo-centro" | "baixo-direita" | "cima-direita" | null = null;

  if (d.so === "android") {
    if (temPedido) {
      titulo = "Falta só 1 toque";
      acao = (
        <button onClick={instalar} className="w-full rounded-full bg-salmao-500 py-4 text-lg font-extrabold text-white shadow-lg shadow-salmao-500/30">
          📲 Instalar agora
        </button>
      );
      passos = [{ icone: "✅", texto: <>Na janela que aparece, toca em <b>Instalar</b>.</> }];
    } else if (d.navegador === "samsung") {
      passos = [
        { icone: "☰", texto: <>Toca no menu <b>☰</b> (em baixo, à direita).</> },
        { icone: "➕", texto: <>Escolhe <b>Adicionar página a</b> → <b>Ecrã principal</b>.</> },
      ];
      seta = "baixo-direita";
    } else if (d.navegador === "chrome" || d.navegador === "edge" || d.navegador === "firefox") {
      passos = [
        { icone: "⋮", texto: <>Toca no menu <b>⋮</b> (em cima, à direita).</> },
        { icone: "📲", texto: <>Escolhe <b>Instalar app</b> ou <b>Adicionar ao ecrã principal</b>.</> },
        { icone: "✅", texto: <>Confirma em <b>Instalar</b>.</> },
      ];
      seta = "cima-direita";
    } else {
      titulo = "Abre no Chrome para instalar";
      acao = (
        <button onClick={abrirNoChrome} className="w-full rounded-full bg-salmao-500 py-4 text-lg font-extrabold text-white">
          Abrir no Chrome
        </button>
      );
    }
  } else if (d.dentroDeApp) {
    // iPhone dentro do Instagram, Facebook, etc.: tem de passar para o Safari
    titulo = "Abre no Safari para instalar";
    acao = (
      <div className="space-y-2">
        <a href={`x-safari-${link}`} className="block w-full rounded-full bg-salmao-500 py-4 text-center text-lg font-extrabold text-white">
          🧭 Abrir no Safari
        </a>
        <button onClick={copiar} className="w-full rounded-full bg-zinc-100 py-3 text-sm font-bold">
          {copiado ? "✓ Link copiado: cola-o no Safari" : "Copiar link"}
        </button>
      </div>
    );
    passos = [{ icone: "•••", texto: <>Se o botão não funcionar, toca em <b>•••</b> e escolhe <b>Abrir no Safari</b>.</> }];
  } else if (d.navegador === "safari" && d.versaoSafari >= 26) {
    passos = [
      { icone: "•••", texto: <>Toca em <b>•••</b> ao lado da barra de endereço.</> },
      { icone: <IconePartilhar />, texto: <>Toca em <b>Partilhar</b>.</> },
      { icone: <IconeAdicionar />, texto: <>Escolhe <b>Adicionar ao ecrã principal</b> (se não aparecer, toca em <b>Ver mais</b>).</> },
      { icone: "✅", texto: <>Toca em <b>Adicionar</b>. Pronto!</> },
    ];
    seta = d.ipad ? "cima-direita" : "baixo-direita";
  } else if (d.navegador === "safari") {
    passos = [
      { icone: <IconePartilhar />, texto: <>Toca no botão <b>Partilhar</b> {d.ipad ? "(em cima)" : "(em baixo, ao centro)"}.</> },
      { icone: <IconeAdicionar />, texto: <>Desliza e escolhe <b>Adicionar ao ecrã principal</b>.</> },
      { icone: "✅", texto: <>Toca em <b>Adicionar</b>. Pronto!</> },
    ];
    seta = d.ipad ? "cima-direita" : "baixo-centro";
  } else {
    // Chrome, Edge ou Firefox no iPhone
    passos = [
      { icone: <IconePartilhar />, texto: <>Toca no botão <b>Partilhar</b> na barra de endereço.</> },
      { icone: <IconeAdicionar />, texto: <>Escolhe <b>Adicionar ao ecrã principal</b>.</> },
      { icone: "✅", texto: <>Toca em <b>Adicionar</b>. Pronto!</> },
    ];
    seta = "cima-direita";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center" onClick={fechar}>
      <div
        className="w-full max-w-md rounded-t-[2rem] bg-white p-6 pb-10 text-tinta shadow-2xl sm:rounded-[2rem] sm:pb-6 animate-[subir_.25s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-salmao-500 text-3xl shadow-md shadow-salmao-500/30">🍣</span>
          <div className="flex-1">
            <p className="text-lg font-extrabold leading-tight">{titulo}</p>
            <p className="text-sm text-zinc-500">O ícone fica no teu ecrã, como qualquer app.</p>
          </div>
          <button onClick={fechar} aria-label="Fechar" className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-lg">
            ✕
          </button>
        </div>

        {passos.length > 0 && (
          <ol className="mt-5 space-y-2.5">
            {passos.map((p, n) => (
              <li key={n} className="flex items-center gap-3 rounded-2xl bg-zinc-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-salmao-500 text-sm font-extrabold text-white">{n + 1}</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-salmao-600 shadow-sm">{p.icone}</span>
                <span className="text-sm">{p.texto}</span>
              </li>
            ))}
          </ol>
        )}
        {acao && <div className="mt-5">{acao}</div>}
      </div>

      {seta && <Seta onde={seta} />}
    </div>
  );
}

type Passo = { icone: React.ReactNode; texto: React.ReactNode };

/** Seta animada a apontar para o botão do navegador que é preciso tocar. */
function Seta({ onde }: { onde: "baixo-centro" | "baixo-direita" | "cima-direita" }) {
  const pos = {
    "baixo-centro": "bottom-1 left-1/2 -translate-x-1/2",
    "baixo-direita": "bottom-1 right-5",
    "cima-direita": "top-1 right-4",
  }[onde];
  return (
    <div className={`pointer-events-none fixed z-50 ${pos}`}>
      <span className="block animate-bounce text-5xl drop-shadow-lg">{onde === "cima-direita" ? "👆" : "👇"}</span>
    </div>
  );
}

function IconePartilhar() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#0a84ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12M8 7l4-4 4 4" />
      <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  );
}

function IconeAdicionar() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#14141f" strokeWidth="2" strokeLinecap="round">
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}
