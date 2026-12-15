"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, Chip, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type UsoAnuncios,
  type Veiculo,
} from "@/lib/api";

export default function CrmEstoquePage() {
  const router = useRouter();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [uso, setUso] = useState<UsoAnuncios | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<string>("TODOS");
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [publicandoId, setPublicandoId] = useState<number | null>(null);

  const loadEstoque = useCallback(async () => {
    setLoading(true);
    try {
      const [v, u] = await Promise.all([
        apiFetch<Veiculo[]>("/crm/veiculos", { auth: true }),
        apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true }),
      ]);
      setVeiculos(v);
      setUso(u);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getStoredAuth()) {
      router.replace("/entrar");
      return;
    }
    loadEstoque();
  }, [router, loadEstoque]);

  async function handlePublicar(v: Veiculo) {
    setPublicandoId(v.id);
    setActionError(null);
    try {
      await apiFetch("/crm/anuncios/publicar", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          veiculoId: v.id,
          titulo: `${v.marca} ${v.modelo} ${v.versao ?? ""} ${v.anoModelo}`.trim(),
        }),
      });
      await loadEstoque();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Erro ao publicar anúncio.");
    } finally {
      setPublicandoId(null);
    }
  }

  function handleExportCsv() {
    const header = "Marca;Modelo;Versao;Placa;AnoModelo;Km;PrecoVenda;ValorFipe;Status\n";
    const rows = veiculos
      .map(
        (v) =>
          `${v.marca};${v.modelo};${v.versao ?? ""};${v.placa ?? ""};${v.anoModelo};${v.km};${v.precoVenda};${v.valorFipe ?? ""};${v.status}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "estoque-zuvvi.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtrados = veiculos.filter((v) => {
    if (filtroStatus !== "TODOS" && v.status !== filtroStatus) return false;
    if (busca.trim()) {
      const q = busca.toLowerCase();
      return (
        v.marca.toLowerCase().includes(q) ||
        v.modelo.toLowerCase().includes(q) ||
        (v.placa ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
            Estoque
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              Exportar
            </Button>
            <Link href="/crm/estoque/novo">
              <Button size="sm">+ Novo veículo</Button>
            </Link>
          </div>
        </div>

        {/* Filtros de status (Page 13) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Chip active={filtroStatus === "TODOS"} onClick={() => setFiltroStatus("TODOS")}>
              Todos ({veiculos.length})
            </Chip>
            <Chip active={filtroStatus === "DISPONIVEL"} onClick={() => setFiltroStatus("DISPONIVEL")}>
              Disponível
            </Chip>
            <Chip active={filtroStatus === "RESERVADO"} onClick={() => setFiltroStatus("RESERVADO")}>
              Reservado
            </Chip>
            <Chip active={filtroStatus === "EM_NEGOCIACAO"} onClick={() => setFiltroStatus("EM_NEGOCIACAO")}>
              Em negociação
            </Chip>
            <Chip active={filtroStatus === "VENDIDO"} onClick={() => setFiltroStatus("VENDIDO")}>
              Vendido
            </Chip>
          </div>
          {uso && (
            <Link href="/crm/anuncios" className="text-xs font-semibold text-[#F5622D] hover:underline">
              Anúncios ativos: {uso.ativos} de {uso.limite} →
            </Link>
          )}
        </div>

        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por modelo ou placa..."
          className="min-h-11 w-full rounded-xl border border-[#C5CEDF] bg-white px-4 text-sm text-[#1B2A4A] focus:border-[#F5622D] focus:outline-none"
        />

        {actionError && (
          <div className="rounded-xl border border-[#E5484D] bg-[#FEECEC] p-4 text-sm text-[#E5484D]">
            {actionError}
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E8ECF4] bg-[#F4F6FA] text-xs font-semibold text-[#6B7A99] uppercase">
                <tr>
                  <th className="px-5 py-3">Veículo</th>
                  <th className="px-5 py-3">Placa</th>
                  <th className="px-5 py-3">Ano</th>
                  <th className="px-5 py-3">Preço</th>
                  <th className="px-5 py-3">FIPE</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Anúncio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-[#6B7A99]">
                      Carregando estoque...
                    </td>
                  </tr>
                ) : filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-[#6B7A99]">
                      Nenhum veículo encontrado.
                    </td>
                  </tr>
                ) : (
                  filtrados.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F4F6FA]/60">
                      <td className="px-5 py-3 font-semibold text-[#061430]">
                        {v.marca} {v.modelo} {v.versao ?? ""}
                      </td>
                      <td className="px-5 py-3 font-[family-name:var(--font-mono)] text-xs text-[#6B7A99]">
                        {v.placa ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-[#6B7A99]">{v.anoModelo}</td>
                      <td className="px-5 py-3 font-[family-name:var(--font-mono)] font-bold text-[#061430]">
                        {formatBRL(v.precoVenda)}
                      </td>
                      <td className="px-5 py-3 font-[family-name:var(--font-mono)] text-xs text-[#6B7A99]">
                        {v.valorFipe ? formatBRL(v.valorFipe) : "—"}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge
                          variant={
                            v.status === "DISPONIVEL"
                              ? "disponivel"
                              : v.status === "RESERVADO"
                              ? "reservado"
                              : v.status === "EM_NEGOCIACAO"
                              ? "info"
                              : "vendido"
                          }
                        >
                          {v.status}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-3">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={publicandoId === v.id}
                          onClick={() => handlePublicar(v)}
                        >
                          {publicandoId === v.id ? "Publicando..." : "Publicar"}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
