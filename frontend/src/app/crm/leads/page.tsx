"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, Chip, StatusBadge } from "@/components/ui";
import { apiFetch, getStoredAuth, type LeadItem } from "@/lib/api";

export default function CrmLeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<"TODOS" | "NOVOS" | "SEM_RESPOSTA">("TODOS");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getStoredAuth()) {
      router.replace("/entrar");
      return;
    }
    apiFetch<LeadItem[]>("/crm/leads", { auth: true })
      .then((list) => {
        setLeads(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filtered = leads.filter((l) => {
    if (filtro === "NOVOS") return l.status === "NOVO";
    if (filtro === "SEM_RESPOSTA") return l.status === "NOVO" || l.status === "SEM_RESPOSTA";
    return true;
  });

  const selected = filtered.find((l) => l.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
            Leads
          </h1>
          <div className="flex flex-wrap gap-2">
            <Chip active={filtro === "TODOS"} onClick={() => setFiltro("TODOS")}>
              Todos ({leads.length})
            </Chip>
            <Chip active={filtro === "NOVOS"} onClick={() => setFiltro("NOVOS")}>
              Novos ({leads.filter((l) => l.status === "NOVO").length})
            </Chip>
            <Chip active={filtro === "SEM_RESPOSTA"} onClick={() => setFiltro("SEM_RESPOSTA")}>
              Sem resposta
            </Chip>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[#6B7A99]">Carregando leads...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-10 text-center">
            <p className="font-semibold text-[#061430]">Nenhum lead ainda</p>
            <p className="mt-1 text-sm text-[#6B7A99]">
              Publique veículos no estoque para começar a receber interessados do marketplace.
            </p>
            <Link href="/crm/estoque/novo" className="mt-4 inline-block">
              <Button size="sm">Publicar veículo</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Queue */}
            <section className="space-y-3">
              {filtered.map((lead) => {
                const isSelected = selected?.id === lead.id;
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setSelectedId(lead.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl border bg-white p-4 text-left transition ${
                      isSelected ? "border-2 border-[#F5622D]" : "border-[#C5CEDF] hover:border-[#061430]"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#061430]">{lead.nome}</p>
                      <p className="text-xs text-[#6B7A99]">
                        Origem: {lead.origem} · {lead.email ?? "Sem e-mail"}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge variant={lead.status === "NOVO" ? "info" : "reservado"}>
                        {lead.status}
                      </StatusBadge>
                      <p className="mt-1 text-[11px] text-[#6B7A99]">
                        {new Date(lead.criadoEm).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Detail panel (Page 16) */}
            {selected && (
              <aside className="h-fit rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
                <div>
                  <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                    {selected.nome}
                  </h2>
                  <p className="text-xs text-[#6B7A99]">Origem: {selected.origem}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#6B7A99]">E-mail / Contato</p>
                  <p className="text-sm font-semibold text-[#1B2A4A]">
                    {selected.email ?? "Registrado no marketplace"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#6B7A99]">Mensagem</p>
                  <p className="text-sm text-[#1B2A4A]">
                    {selected.mensagem ?? "Solicitou visualização do telefone do anúncio."}
                  </p>
                </div>

                <div className="border-t border-[#E8ECF4] pt-4">
                  <p className="text-xs font-semibold text-[#6B7A99]">Histórico</p>
                  <ul className="mt-2 space-y-2 text-xs text-[#1B2A4A]">
                    <li>● Lead criado pelo marketplace</li>
                    <li>○ {selected.telefoneRevelado ? "Telefone revelado ao comprador" : "Contato registrado"}</li>
                  </ul>
                </div>

                <Link href="/crm/funil" className="block">
                  <Button className="w-full">Mover para o funil</Button>
                </Link>
              </aside>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
