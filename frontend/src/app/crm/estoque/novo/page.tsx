"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, Field, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type FipeReferencia,
  type UsoAnuncios,
} from "@/lib/api";

export default function NovoVeiculoPage() {
  const router = useRouter();
  const [marca, setMarca] = useState("Toyota");
  const [modelo, setModelo] = useState("Corolla");
  const [versao, setVersao] = useState("XEi 2.0");
  const [anoFabricacao, setAnoFabricacao] = useState("2021");
  const [anoModelo, setAnoModelo] = useState("2021");
  const [placa, setPlaca] = useState("");
  const [km, setKm] = useState("42000");
  const [cambio, setCambio] = useState("AUTOMATICO");
  const [combustivel, setCombustivel] = useState("FLEX");
  const [precoVenda, setPrecoVenda] = useState("109900");
  const [custoAquisicao, setCustoAquisicao] = useState("");
  const [publicarAoSalvar, setPublicarAoSalvar] = useState(true);

  const [fipe, setFipe] = useState<FipeReferencia | null>(null);
  const [loadingFipe, setLoadingFipe] = useState(false);
  const [uso, setUso] = useState<UsoAnuncios | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth) {
      router.replace("/entrar");
      return;
    }
    apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true })
      .then(setUso)
      .catch(() => {});
  }, [router]);

  async function handleConsultarFipe() {
    setLoadingFipe(true);
    try {
      const qs = new URLSearchParams({
        marca,
        modelo,
        anoModelo,
      });
      const res = await apiFetch<FipeReferencia>(`/public/fipe/referencia?${qs.toString()}`);
      setFipe(res);
    } catch {
      setFipe(null);
    } finally {
      setLoadingFipe(false);
    }
  }

  async function handleSubmit(publishNow: boolean) {
    setSaving(true);
    setError(null);
    try {
      const veiculo = await apiFetch<{ id: number }>("/crm/veiculos", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          marca,
          modelo,
          versao: versao || null,
          placa: placa || null,
          codigoFipe: fipe?.codigoFipe ?? null,
          anoFabricacao: Number(anoFabricacao),
          anoModelo: Number(anoModelo),
          km: Number(km),
          cambio,
          combustivel,
          valorFipe: fipe?.valorReferencia ?? null,
          precoVenda: Number(precoVenda),
        }),
      });

      if (publishNow) {
        await apiFetch("/crm/anuncios/publicar", {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            veiculoId: veiculo.id,
            titulo: `${marca} ${modelo} ${versao} ${anoModelo}`.trim(),
          }),
        });
      }

      router.push("/crm/estoque");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar veículo.");
    } finally {
      setSaving(false);
    }
  }

  const diffPercent =
    fipe && Number(precoVenda) > 0
      ? (((Number(precoVenda) - fipe.valorReferencia) / fipe.valorReferencia) * 100).toFixed(1)
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />
      <main className="flex-1 p-6 lg:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link href="/crm/estoque" className="text-xs font-semibold text-[#6B7A99] hover:text-[#F5622D]">
              ← Voltar para Estoque
            </Link>
            <h1 className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Novo veículo
            </h1>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-5">
            <h2 className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
              Dados do veículo
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Marca" value={marca} onChange={(e) => setMarca(e.target.value)} />
              <Field label="Modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} />
              <Field label="Versão" value={versao} onChange={(e) => setVersao(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <Field label="Ano fab." type="number" value={anoFabricacao} onChange={(e) => setAnoFabricacao(e.target.value)} />
                <Field label="Ano modelo" type="number" value={anoModelo} onChange={(e) => setAnoModelo(e.target.value)} />
              </div>
              <Field label="Placa" value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} placeholder="ABC1D23" />
              <Field label="Quilometragem" type="number" value={km} onChange={(e) => setKm(e.target.value)} />
              <label className="block space-y-1.5">
                <span className="block text-sm font-semibold text-[#6B7A99]">Câmbio</span>
                <select
                  value={cambio}
                  onChange={(e) => setCambio(e.target.value)}
                  className="h-12 w-full rounded-lg border-[1.5px] border-[#C5CEDF] bg-white px-4 text-[16px] text-[#1B2A4A] focus:border-2 focus:border-[#F5622D] focus:outline-none"
                >
                  <option value="AUTOMATICO">Automático</option>
                  <option value="MANUAL">Manual</option>
                  <option value="CVT">CVT</option>
                  <option value="AUTOMATIZADO">Automatizado</option>
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="block text-sm font-semibold text-[#6B7A99]">Combustível</span>
                <select
                  value={combustivel}
                  onChange={(e) => setCombustivel(e.target.value)}
                  className="h-12 w-full rounded-lg border-[1.5px] border-[#C5CEDF] bg-white px-4 text-[16px] text-[#1B2A4A] focus:border-2 focus:border-[#F5622D] focus:outline-none"
                >
                  <option value="FLEX">Flex</option>
                  <option value="GASOLINA">Gasolina</option>
                  <option value="ETANOL">Etanol</option>
                  <option value="DIESEL">Diesel</option>
                  <option value="HIBRIDO">Híbrido</option>
                  <option value="ELETRICO">Elétrico</option>
                  <option value="GNV">GNV</option>
                </select>
              </label>
              <Field label="Preço de venda (R$)" type="number" value={precoVenda} onChange={(e) => setPrecoVenda(e.target.value)} />
              <Field label="Custo de aquisição (opcional)" type="number" value={custoAquisicao} onChange={(e) => setCustoAquisicao(e.target.value)} placeholder="Alimentará Fase 2" />
            </div>

            {error && (
              <p className="rounded-lg bg-[#FEECEC] px-3 py-2 text-sm text-[#E5484D]">{error}</p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#E8ECF4] pt-4">
              <Button variant="secondary" disabled={saving} onClick={() => handleSubmit(false)}>
                Salvar
              </Button>
              <Button disabled={saving} onClick={() => handleSubmit(publicarAoSalvar)}>
                {saving ? "Salvando..." : "Publicar"}
              </Button>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-xl border border-[#C5CEDF] bg-white p-5 space-y-3">
              <h2 className="font-[family-name:var(--font-poppins)] text-sm font-bold text-[#061430]">
                Referência FIPE
              </h2>
              <p className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[#061430]">
                {fipe ? formatBRL(fipe.valorReferencia) : "Consulte a tabela"}
              </p>
              <p className="text-xs text-[#6B7A99]">
                {fipe ? `Cache · ${fipe.mesReferencia}` : "Clique abaixo para buscar referência FIPE"}
              </p>
              {diffPercent !== null && (
                <StatusBadge variant={Number(diffPercent) <= 0 ? "disponivel" : "reservado"}>
                  {Math.abs(Number(diffPercent))}% {Number(diffPercent) <= 0 ? "abaixo da FIPE" : "acima da FIPE"}
                </StatusBadge>
              )}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                disabled={loadingFipe}
                onClick={handleConsultarFipe}
              >
                {loadingFipe ? "Consultando..." : "Atualizar FIPE"}
              </Button>
            </div>

            <div className="rounded-xl border border-[#C5CEDF] bg-white p-5 space-y-3">
              <h2 className="font-[family-name:var(--font-poppins)] text-sm font-bold text-[#061430]">
                Anúncio no marketplace
              </h2>
              <label className="flex cursor-pointer items-center justify-between text-sm font-semibold text-[#1B2A4A]">
                <span>Publicar ao salvar</span>
                <input
                  type="checkbox"
                  checked={publicarAoSalvar}
                  onChange={(e) => setPublicarAoSalvar(e.target.checked)}
                  className="h-5 w-5 accent-[#F5622D]"
                />
              </label>
              {uso && (
                <>
                  <p className="text-xs text-[#6B7A99]">
                    Ativos: <strong className="text-[#061430]">{uso.ativos} de {uso.limite}</strong> · restam {uso.disponiveis}
                  </p>
                  <div className="h-2 overflow-hidden rounded-full bg-[#E8ECF4]">
                    <div
                      className={`h-full ${
                        uso.disponiveis === 0 ? "bg-[#E5484D]" : "bg-[#F5622D]"
                      }`}
                      style={{ width: `${Math.min(100, (uso.ativos / Math.max(1, uso.limite)) * 100)}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
