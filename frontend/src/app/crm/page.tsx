"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type KanbanData,
  type LeadItem,
  type UsoAnuncios,
} from "@/lib/api";

export default function CrmDashboardPage() {
  const [uso, setUso] = useState<UsoAnuncios | null>(null);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [kanban, setKanban] = useState<KanbanData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth?.accessToken) {
      setError("Faça login com uma conta de loja para acessar os dados reais do CRM.");
      return;
    }

    Promise.all([
      apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true }),
      apiFetch<LeadItem[]>("/crm/leads", { auth: true }),
      apiFetch<KanbanData>("/crm/funil", { auth: true }),
    ])
      .then(([u, l, k]) => {
        setUso(u);
        setLeads(l);
        setKanban(k);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const abertas = kanban?.oportunidades.filter((o) => o.status === "ABERTA") ?? [];
  const ganhas = kanban?.oportunidades.filter((o) => o.status === "GANHA") ?? [];
  const valorAbertas = abertas.reduce((acc, o) => acc + (o.valorEstimado ?? 0), 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM da Loja" />

      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              Dashboard gerencial
            </h1>
            <p className="mt-1 text-[#6B7A99]">
              Indicadores de leads, funil e limite de anúncios da sua loja
            </p>
          </div>
          <Link href="/crm/estoque">
            <Button>+ Novo veículo</Button>
          </Link>
        </div>

        {error ? (
          <div className="rounded-xl border border-[#F5622D] bg-[#FFE9E0] p-4 text-sm font-semibold text-[#1B2A4A]">
            {error}{" "}
            <Link href="/entrar" className="text-[#F5622D] underline">
              Ir para login
            </Link>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Leads capturados</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              {leads.length}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#1FB784]">Origem Marketplace</p>
          </div>

          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Anúncios ativos</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              {uso ? `${uso.ativos} / ${uso.limite}` : "0 / 20"}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#F5622D]">
              {uso ? `${uso.disponiveis} vagas disponíveis` : "Plano Lojista"}
            </p>
          </div>

          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Oportunidades abertas</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              {abertas.length}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#6B7A99]">
              {formatBRL(valorAbertas)} em negociação
            </p>
          </div>

          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Vendas fechadas</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              {ganhas.length}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#1FB784]">Funil concluído</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#1B2A4A]">
                Funil comercial
              </h2>
              <Link href="/crm/funil" className="text-sm font-semibold text-[#F5622D] hover:underline">
                Abrir Kanban →
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {(kanban?.etapas ?? []).slice(0, 4).map((etapa) => {
                const count =
                  kanban?.oportunidades.filter((o) => o.etapaId === etapa.id).length ?? 0;
                const pct = Math.min(100, count * 20);
                return (
                  <div key={etapa.id} className="space-y-1.5">
                    <div className="flex justify-between text-sm font-semibold">
                      <span className="text-[#1B2A4A]">{etapa.nome}</span>
                      <span className="text-[#6B7A99]">{count} oportunidades</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-[#E8ECF4]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: etapa.corHex ?? "#F5622D",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#1B2A4A]">
              Últimos leads do Marketplace
            </h2>
            <div className="mt-4 space-y-3">
              {leads.length === 0 ? (
                <p className="text-sm text-[#6B7A99]">Nenhum lead registrado ainda.</p>
              ) : (
                leads.slice(0, 5).map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between rounded-lg bg-[#F4F6FA] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1B2A4A]">{lead.nome}</p>
                      <p className="text-xs text-[#6B7A99]">
                        {lead.origem} {lead.telefoneRevelado ? "• Telefone revelado" : ""}
                      </p>
                    </div>
                    <StatusBadge status={lead.status} />
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
