"use client";

import { useEffect, useState } from "react";

/** Barra de "selecionar todas" + botão eliminar, para a lista de mensagens enviadas. */
export function BarraSelecao({ formId }: { formId: string }) {
  const [n, setN] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    const caixas = () => Array.from(form.querySelectorAll<HTMLInputElement>('input[name="ids"]'));
    const contar = () => {
      setN(caixas().filter((c) => c.checked).length);
      setTotal(caixas().length);
    };
    contar();
    form.addEventListener("change", contar);
    return () => form.removeEventListener("change", contar);
  }, [formId]);

  const todas = (v: boolean) => {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    form?.querySelectorAll<HTMLInputElement>('input[name="ids"]').forEach((c) => (c.checked = v));
    setN(v ? total : 0);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-zinc-100 bg-zinc-50 px-5 py-3">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <input type="checkbox" className="h-4 w-4 accent-salmao-500" checked={total > 0 && n === total} onChange={(e) => todas(e.target.checked)} />
        Selecionar todas
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-500">
        <input type="checkbox" name="do_sino" defaultChecked className="h-4 w-4 accent-salmao-500" />
        Apagar também do sino dos clientes
      </label>
      <button
        disabled={n === 0}
        className="ml-auto rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
      >
        🗑 Eliminar {n > 0 ? `(${n})` : "selecionadas"}
      </button>
    </div>
  );
}
