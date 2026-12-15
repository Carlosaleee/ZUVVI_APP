"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, Field, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type KanbanData,
  type LeadItem,
  type Oportunidade,
  type Veiculo,
} from "@/lib/api";

interface PropostaEnviada {
  id: number;
  clienteNome: string;
  veiculoTitulo: string;
  valorProposto: number;
  status: string;
}

export default function CrmClientesPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [oportunidades, setOportunidades] = useState<Oportunidade[]>([]);
  const [oportunidadeId, setOportunidadeId] = useState("");
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);

  const [veiculoId, setVeiculoId] = useState("");
  const [valorProposto, setValorProposto] = useState("105000");
  const [valorEntrada, setValorEntrada] = useState("30000");
  const [validadeDias, setValidadeDias] = useState("7");
  const [observacoes, setObservacoes] = useState("");
  const [propostas, setPropostas] = useState<PropostaEnviada[]>([]);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!getStoredAuth()) {
      router.replace("/entrar");
      return;
    }
    Promise.all([
      apiFetch<LeadItem[]>("/crm/leads", { auth: true }).catch(() => []),
      apiFetch<Veiculo[]>("/crm/veiculos", { auth: true }).catch(() => []),
      apiFetch<KanbanData>("/crm/funil", { auth: true }).catch(() => null),
    ]).then(([l, v, kanban]) => {
      setLeads(l);
      setVeiculos(v);
      const ops = kanban?.oportunidades ?? [];
      setOportunidades(ops);
      if (ops.length > 0) setOportunidadeId(String(ops[0].id));
      if (l.length > 0) setSelectedLead(l[0]);
      if (v.length > 0) {
        setVeiculoId(String(v[0].id));
        setValorProposto(String(v[0].precoVenda));
      }
    });
  }, [router]);

  async function handleEnviarProposta(e: React.FormEvent) {
    e.preventDefault();
    if (!veiculoId || !oportunidadeId) {
      setFeedback("Selecione uma oportunidade do funil e um veículo do estoque.");
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{ id: number; status: string }>("/crm/propostas", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          oportunidadeId: Number(oportunidadeId),
          veiculoId: Number(veiculoId),
          valorProposto: Number(valorProposto),
          entrada: Number(valorEntrada || 0),
          condicoes: observacoes || `Validade de ${validadeDias} dias`,
        }),
      });
      const v = veiculos.find((item) => item.id === Number(veiculoId));
      setPropostas((prev) => [
        {
          id: res.id,
          clienteNome: selectedLead?.nome ?? "Cliente da loja",
          veiculoTitulo: v ? `${v.marca} ${v.modelo}` : `Veículo #${veiculoId}`,
          valorProposto: Number(valorProposto),
          status: res.status ?? "ENVIADA",
        },
        ...prev,
      ]);
      setFeedback("Proposta registrada com sucesso.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Erro ao enviar proposta.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
          Clientes e propostas comerciais
        </h1>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Ficha do cliente (Page 18) */}
          <aside className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8ECF4] text-lg font-bold text-[#061430]">
                {(selectedLead?.nome ?? "C")[0]}
              </div>
              <div>
                <h2 className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
                  {selectedLead?.nome ?? "Selecione um cliente"}
                </h2>
                <p className="text-xs text-[#6B7A99]">
                  Origem: {selectedLead?.origem ?? "Marketplace ZUVVI"}
                </p>
              </div>
            </div>

            {leads.length > 0 && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#6B7A99]">Trocar cliente / lead</span>
                <select
                  value={selectedLead?.id ?? ""}
                  onChange={(e) => {
                    const found = leads.find((l) => l.id === Number(e.target.value));
                    if (found) setSelectedLead(found);
                  }}
                  className="min-h-10 w-full rounded-lg border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nome} ({l.status})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="space-y-2 border-t border-[#E8ECF4] pt-4 text-sm">
              <p>
                <span className="block text-xs text-[#6B7A99]">E-mail</span>
                <strong className="text-[#1B2A4A]">{selectedLead?.email ?? "Não informado"}</strong>
              </p>
              <p>
                <span className="block text-xs text-[#6B7A99]">Consentimentos (LGPD)</span>
                <span className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-[#147A57]">
                  ✓ Contato comercial autorizado
                </span>
              </p>
            </div>
          </aside>

          {/* Nova proposta + Propostas enviadas (Page 18) */}
          <div className="space-y-6">
            <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
              <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                Nova proposta
              </h2>
              <form onSubmit={handleEnviarProposta} className="mt-4 space-y-4">
                <label className="block space-y-1">
                  <span className="text-sm font-semibold text-[#1B2A4A]">Oportunidade no funil</span>
                  <select
                    value={oportunidadeId}
                    onChange={(e) => setOportunidadeId(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
                  >
                    {oportunidades.length === 0 ? (
                      <option value="">Nenhuma oportunidade no funil (receba um lead primeiro)</option>
                    ) : (
                      oportunidades.map((op) => (
                        <option key={op.id} value={op.id}>
                          #{op.id} · {op.titulo}
                        </option>
                      ))
                    )}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-sm font-semibold text-[#1B2A4A]">Veículo do estoque</span>
                  <select
                    value={veiculoId}
                    onChange={(e) => setVeiculoId(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
                  >
                    {veiculos.length === 0 ? (
                      <option value="">Nenhum veículo cadastrado</option>
                    ) : (
                      veiculos.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.marca} {v.modelo} {v.anoModelo} — {formatBRL(v.precoVenda)}
                        </option>
                      ))
                    )}
                  </select>
                </label>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Valor proposto (R$)"
                    type="number"
                    value={valorProposto}
                    onChange={(e) => setValorProposto(e.target.value)}
                  />
                  <Field
                    label="Entrada (R$)"
                    type="number"
                    value={valorEntrada}
                    onChange={(e) => setValorEntrada(e.target.value)}
                  />
                  <Field
                    label="Validade (dias)"
                    type="number"
                    value={validadeDias}
                    onChange={(e) => setValidadeDias(e.target.value)}
                  />
                </div>

                <Field
                  label="Observações"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Condições de pagamento, troca ou entrega..."
                />

                {feedback && (
                  <p className="rounded-lg bg-[#E8F8F2] px-3 py-2 text-xs font-semibold text-[#147A57]">
                    {feedback}
                  </p>
                )}

                <div className="flex justify-end">
                  <Button type="submit" disabled={sending || !veiculoId}>
                    {sending ? "Enviando..." : "Enviar proposta"}
                  </Button>
                </div>
              </form>
            </section>

            <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
              <h2 className="mb-3 font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
                Propostas enviadas
              </h2>
              {propostas.length === 0 ? (
                <p className="text-sm text-[#6B7A99]">
                  Nenhuma proposta enviada nesta sessão ainda.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {propostas.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-[#E8ECF4] p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#061430]">
                          {p.veiculoTitulo} · {p.clienteNome}
                        </p>
                        <p className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#F5622D]">
                          {formatBRL(p.valorProposto)}
                        </p>
                      </div>
                      <StatusBadge variant="info">{p.status}</StatusBadge>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
