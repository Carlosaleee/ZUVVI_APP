"use client";

import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { StatusBadge } from "@/components/ui";
import { apiFetch, formatBRL, getStoredAuth, type KanbanData } from "@/lib/api";

export default function CrmFunilPage() {
  const [kanban, setKanban] = useState<KanbanData | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function carregar() {
    const auth = getStoredAuth();
    if (!auth?.accessToken) {
      setError("Faça login como lojista para visualizar o Kanban.");
      return;
    }
    try {
      const data = await apiFetch<KanbanData>("/crm/funil", { auth: true });
      setKanban(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar funil");
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function mover(oportunidadeId: number, novaEtapaId: number) {
    setError(null);
    try {
      await apiFetch(`/crm/oportunidades/${oportunidadeId}/etapa`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ etapaId: novaEtapaId }),
      });
      await carregar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao mover etapa");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="Funil Kanban" />

      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
            Funil de vendas (Kanban)
          </h1>
          <p className="mt-1 text-[#6B7A99]">
            Acompanhe cada oportunidade do primeiro contato até a venda
          </p>
        </div>

        {error ? (
          <div className="rounded-xl border border-[#E5484D] bg-white p-4 text-sm font-semibold text-[#E5484D]">
            {error}
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {(kanban?.etapas ?? []).map((etapa, idx) => {
            const ops = (kanban?.oportunidades ?? []).filter((o) => o.etapaId === etapa.id);
            const nextEtapa = kanban?.etapas[idx + 1];
            return (
              <section
                key={etapa.id}
                className="flex flex-col gap-3 rounded-xl bg-[#E8ECF4] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#1B2A4A]">{etapa.nome}</h2>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#6B7A99]">
                    {ops.length}
                  </span>
                </div>

                {ops.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#C5CEDF] p-4 text-center text-xs text-[#6B7A99]">
                    Sem oportunidades
                  </p>
                ) : (
                  ops.map((op) => (
                    <div
                      key={op.id}
                      className="space-y-2 rounded-lg border border-[#C5CEDF] bg-white p-3.5"
                    >
                      <p className="text-sm font-semibold text-[#1B2A4A]">{op.titulo}</p>
                      <p className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#F5622D]">
                        {formatBRL(op.valorEstimado)}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <StatusBadge status={op.status} />
                        {nextEtapa ? (
                          <button
                            type="button"
                            onClick={() => mover(op.id, nextEtapa.id)}
                            className="cursor-pointer text-xs font-semibold text-[#F5622D] hover:underline"
                          >
                            Avançar →
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
