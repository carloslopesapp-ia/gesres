"use client";

import { useActionState } from "react";
import { criarPrimeiroAdmin, entrar } from "../acoes";
import { Botao, Campo, Cartao } from "@/components/ui";

export function FormLogin({ primeiraVez }: { primeiraVez: boolean }) {
  const [estado, acao, pendente] = useActionState(primeiraVez ? criarPrimeiroAdmin : entrar, undefined);
  return (
    <Cartao>
      <form action={acao} className="space-y-4">
        {primeiraVez && <Campo rotulo="Nome" name="nome" placeholder="Ex.: Carlos" />}
        <Campo rotulo="Email" name="email" type="email" required autoComplete="email" />
        <Campo
          rotulo="Password"
          name="password"
          type="password"
          required
          minLength={primeiraVez ? 8 : undefined}
          autoComplete={primeiraVez ? "new-password" : "current-password"}
        />
        {estado?.erro && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{estado.erro}</p>}
        <Botao className="w-full" disabled={pendente}>
          {pendente ? "A entrar…" : primeiraVez ? "Criar conta de admin" : "Entrar"}
        </Botao>
      </form>
    </Cartao>
  );
}
