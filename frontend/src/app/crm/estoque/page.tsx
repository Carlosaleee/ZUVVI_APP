"use client";

import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, Chip, Field, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type UsoAnuncios,
  type Veiculo,
} from "@/lib/api";

export default function CrmEstoquePage() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [uso, setUso] = useState<UsoAnuncios>({ ativos: 0, limite: 20, disponiveis: 20 });
  const [filtroStatus, setFiltroStatus] = useState<string>("TODOS");
  const [busca, setBusca] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Novo veículo
  const [marca, setMarca] = useState("Toyota");
  const [modelo, setModelo] = useState("Corolla");
  const [versao, setVersao] = useState("XEi 2.0");
  const [placa, setPlaca] = useState("");
  const [anoModelo, setAnoModelo] = useState("2021");
  const [km, setKm] = useState("48000");
  const [precoVenda, setPrecoVenda] = useState("89900");

  async function carregar() {
    const auth = getStoredAuth();
    if (!auth?.accessToken) {
      setFeedback({ type: "err", text: "Faça login como lojista para gerenciar o estoque." });
      return;
    }
    try {
      const [lista, usoAtual] = await Promise.all([
        apiFetch<Veiculo[]>("/crm/veiculos", { auth: true }),
        apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true }),
      ]);
      setVeiculos(lista);
      setUso(usoAtual);
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Erro ao carregar" });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleCriarVeiculo(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiFetch<Veiculo>("/crm/veiculos", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          marca,
          modelo,
          versao,
          placa: placa || null,
          anoFabricacao: Number(anoModelo),
          anoModelo: Number(anoModelo),
          km: Number(km),
          cambio: "AUTOMATICO",
          combustivel: "FLEX",
          precoVenda: Number(precoVenda),
        }),
      });
      setShowForm(false);
      setFeedback({ type: "ok", text: "Veículo cadastrado no estoque." });
      await carregar();
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Erro ao criar" });
    }
  }

  async function handlePublicar(veiculoId: number) {
    setFeedback(null);
    try {
      await apiFetch("/crm/anuncios/publicar", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ veiculoId }),
      });
      setFeedback({ type: "ok", text: "Anúncio publicado no Marketplace ZUVVI." });
      await carregar();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Erro ao publicar anúncio",
      });
    }
  }

  const filtrados = veiculos.filter((v) => {
    if (filtroStatus !== "TODOS" && v.status !== filtroStatus) return false;
    if (busca && !`${v.marca} ${v.modelo} ${v.placa ?? ""}`.toLowerCase().includes(busca.toLowerCase())) {
      return false;
    }
    return true;
  });

  const pct = uso.limite > 0 ? Math.min(100, Math.round((uso.ativos / uso.limite) * 100)) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="Estoque e Limites" />

      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              Estoque e anúncios
            </h1>
            <p className="mt-1 text-[#6B7A99]">
              Sincronizado com Marketplace ZUVVI e regras de limite do plano
            </p>
          </div>
          <Button onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Fechar formulário" : "+ Novo veículo"}
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F5622D] bg-[#FFE9E0] px-5 py-4">
          <p className="text-base font-semibold text-[#F5622D]">
            Uso do plano: {uso.ativos} de {uso.limite} anúncios ativos
          </p>
          <div className="h-3 w-full max-w-xs overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-[#F5622D]" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-sm font-semibold text-[#1B2A4A]">
            {uso.disponiveis} vagas disponíveis
          </span>
        </div>

        {feedback ? (
          <div
            className={`rounded-xl border p-4 text-sm font-semibold ${
              feedback.type === "err"
                ? "border-[#E5484D] bg-white text-[#E5484D]"
                : "border-[#1FB784] bg-white text-[#1FB784]"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        {showForm ? (
          <form
            onSubmit={handleCriarVeiculo}
            className="grid gap-4 rounded-xl border border-[#C5CEDF] bg-white p-6 md:grid-cols-4"
          >
            <Field label="Marca" required value={marca} onChange={(e) => setMarca(e.target.value)} />
            <Field label="Modelo" required value={modelo} onChange={(e) => setModelo(e.target.value)} />
            <Field label="Versão" value={versao} onChange={(e) => setVersao(e.target.value)} />
            <Field label="Placa" value={placa} onChange={(e) => setPlaca(e.target.value)} placeholder="BRA2E19" />
            <Field label="Ano modelo" type="number" required value={anoModelo} onChange={(e) => setAnoModelo(e.target.value)} />
            <Field label="Km" type="number" required value={km} onChange={(e) => setKm(e.target.value)} />
            <Field label="Preço venda (R$)" type="number" required value={precoVenda} onChange={(e) => setPrecoVenda(e.target.value)} />
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Salvar veículo
              </Button>
            </div>
          </form>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full max-w-sm">
            <Field
              placeholder="Buscar por modelo ou placa..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          {[
            ["TODOS", "Todos"],
            ["DISPONIVEL", "Disponível"],
            ["RESERVADO", "Reservado"],
            ["VENDIDO", "Vendido"],
          ].map(([key, label]) => (
            <Chip key={key} active={filtroStatus === key} onClick={() => setFiltroStatus(key)}>
              {label}
            </Chip>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#C5CEDF] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#E8ECF4] text-xs font-semibold text-[#6B7A99] uppercase">
              <tr>
                <th className="px-4 py-3">Veículo</th>
                <th className="px-4 py-3">Placa</th>
                <th className="px-4 py-3">Ano / Km</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C5CEDF]">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6B7A99]">
                    Nenhum veículo encontrado.
                  </td>
                </tr>
              ) : (
                filtrados.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3 font-semibold text-[#1B2A4A]">
                      {v.marca} {v.modelo} {v.versao ?? ""}
                    </td>
                    <td className="px-4 py-3 text-[#6B7A99]">{v.placa ?? "—"}</td>
                    <td className="px-4 py-3 text-[#6B7A99]">
                      {v.anoModelo} • {v.km.toLocaleString("pt-BR")} km
                    </td>
                    <td className="px-4 py-3 font-bold text-[#F5622D]">{formatBRL(v.precoVenda)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="secundario"
                        className="min-h-9 px-4 text-xs"
                        onClick={() => handlePublicar(v.id)}
                      >
                        Publicar anúncio
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
