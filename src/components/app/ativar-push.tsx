"use client";

import { useEffect, useState } from "react";

type Estado = "a-verificar" | "indisponivel" | "ios-instalar" | "bloqueado" | "desligado" | "ligado";

function base64ParaBytes(b64: string) {
  const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

export function AtivarPush() {
  const [estado, setEstado] = useState<Estado>("a-verificar");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    (async () => {
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const instalada = window.matchMedia("(display-mode: standalone)").matches;
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return setEstado(ios && !instalada ? "ios-instalar" : "indisponivel");
      if (Notification.permission === "denied") return setEstado("bloqueado");
      const reg = await navigator.serviceWorker.ready;
      setEstado((await reg.pushManager.getSubscription()) ? "ligado" : "desligado");
    })();
  }, []);

  async function ligar() {
    setOcupado(true);
    try {
      const { chave } = (await (await fetch("/api/push")).json()) as { chave: string | null };
      if (!chave) throw new Error("sem chave");
      if ((await Notification.requestPermission()) !== "granted") return setEstado("bloqueado");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64ParaBytes(chave) });
      await fetch("/api/push", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(sub) });
      setEstado("ligado");
    } catch {
      setEstado("indisponivel");
    } finally {
      setOcupado(false);
    }
  }

  async function desligar() {
    setOcupado(true);
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch("/api/push", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
      await sub.unsubscribe();
    }
    setEstado("desligado");
    setOcupado(false);
  }

  if (estado === "a-verificar") return null;
  const caixa = "flex items-center gap-3 rounded-3xl p-4 text-sm";
  if (estado === "ligado")
    return (
      <div className={`${caixa} bg-emerald-50`}>
        <span className="text-2xl">📲</span>
        <p className="flex-1 font-semibold text-emerald-800">Notificações no telemóvel ativas</p>
        <button onClick={desligar} disabled={ocupado} className="text-xs font-bold text-zinc-500 underline">
          Desligar
        </button>
      </div>
    );
  if (estado === "desligado")
    return (
      <div className={`${caixa} bg-tinta text-white`}>
        <span className="text-2xl">🔔</span>
        <p className="flex-1">Recebe as promoções no telemóvel, mesmo com a app fechada.</p>
        <button onClick={ligar} disabled={ocupado} className="rounded-full bg-salmao-500 px-4 py-2 text-xs font-bold">
          {ocupado ? "…" : "Ativar"}
        </button>
      </div>
    );
  if (estado === "ios-instalar")
    return (
      <div className={`${caixa} bg-zinc-50 text-zinc-600`}>
        <span className="text-2xl">📲</span>
        <p>No iPhone, primeiro instala a app: toca em <b>Partilhar</b> → <b>Adicionar ao ecrã principal</b>, abre-a a partir do ícone e volta aqui.</p>
      </div>
    );
  if (estado === "bloqueado")
    return (
      <div className={`${caixa} bg-zinc-50 text-zinc-600`}>
        <span className="text-2xl">🔕</span>
        <p>As notificações estão bloqueadas. Ativa-as nas definições do navegador para este site.</p>
      </div>
    );
  return null;
}
