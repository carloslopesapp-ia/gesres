"use client";

import Link from "next/link";
import { useActionState } from "react";
import { entrarCliente, registarCliente } from "@/app/(app)/conta/acoes";

const input =
  "w-full rounded-2xl border-0 bg-zinc-100 px-4 py-3.5 text-base outline-none transition placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-salmao-400";

export function FormConta({ modo, convite }: { modo: "registar" | "entrar"; convite?: string }) {
  const [estado, acao, pendente] = useActionState(modo === "registar" ? registarCliente : entrarCliente, undefined);
  return (
    <>
    <div className="mb-6 grid grid-cols-2 rounded-full bg-zinc-100 p-1">
      <Link href="/entrar" className={`rounded-full py-2.5 text-center text-sm font-bold transition ${modo === "entrar" ? "bg-white shadow" : "text-zinc-500"}`}>
        Entrar
      </Link>
      <Link href={convite ? `/registar?convite=${convite}` : "/registar"} className={`rounded-full py-2.5 text-center text-sm font-bold transition ${modo === "registar" ? "bg-white shadow" : "text-zinc-500"}`}>
        Criar conta
      </Link>
    </div>
    <form action={acao} className="space-y-3">
      {modo === "registar" && <input name="nome" required placeholder="Nome" autoComplete="name" className={input} />}
      <input name="email" type="email" required placeholder="Email" autoComplete="email" className={input} />
      {modo === "registar" && (
        <label className="block">
          <span className="mb-1 ml-4 block text-xs font-semibold text-zinc-500">Data de nascimento 🎂</span>
          <input name="data_nascimento" type="date" required max={new Date().toISOString().slice(0, 10)} className={input} />
        </label>
      )}
      {modo === "registar" && <input name="telefone" type="tel" placeholder="Telemóvel (opcional)" autoComplete="tel" className={input} />}
      <input
        name="password"
        type="password"
        required
        minLength={modo === "registar" ? 8 : undefined}
        placeholder={modo === "registar" ? "Password (mín. 8 caracteres)" : "Password"}
        autoComplete={modo === "registar" ? "new-password" : "current-password"}
        className={input}
      />
      {modo === "registar" && (
        <input name="convite" defaultValue={convite} placeholder="Código de convite (opcional)" className={`${input} uppercase placeholder:normal-case`} />
      )}
      {estado?.erro && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{estado.erro}</p>}
      <button disabled={pendente} className="w-full rounded-full bg-salmao-500 py-3.5 font-bold text-white shadow-lg shadow-salmao-500/30 transition active:scale-[.98] disabled:opacity-60">
        {pendente ? "Um momento…" : modo === "registar" ? "Criar conta e ganhar pontos" : "Entrar"}
      </button>
      <p className="pt-2 text-center text-sm text-zinc-500">
        {modo === "registar" ? (
          <>
            Já tens conta? <Link href="/entrar" className="font-bold text-salmao-600">Entrar</Link>
          </>
        ) : (
          <>
            Ainda não tens conta? <Link href="/registar" className="font-bold text-salmao-600">Regista-te</Link>
          </>
        )}
      </p>
    </form>
    </>
  );
}
