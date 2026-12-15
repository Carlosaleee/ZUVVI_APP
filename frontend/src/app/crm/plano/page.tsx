"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  getStoredAuth,
  type AssinaturaResponse,
  type UsoAnuncios,
} from "@/lib/api";

export default function CrmPlanoPage() {
  const router = useRouter();
  const [uso, setUso] = useState<UsoAnuncios | null>(null);
  const [formaPagamento, setFormaPagamento] = useState<"PIX" | "BOLETO" | "CARTAO">("PIX");
  const [assinando, setAssinando] = useState(false);
  const [resultado, setResultado] = useState<AssinaturaResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getStoredAuth()) {
      router.replace("/entrar");
      return;
    }
    apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true })
      .then(setUso)
      .catch(() => {});
  }, [router]);

  async function handleAssinar() {
    setAssinando(true);
    setError(null);
    try {
      const res = await apiFetch<AssinaturaResponse>("/crm/assinaturas/assinar-crm", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ metodoPagamento: formaPagamento }),
      });
      setResultado(res);
      const updatedUso = await apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true });
      setUso(updatedUso);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar assinatura.");
    } finally {
      setAssinando(false);
    }
  }

  const isCrmAtivo = (uso?.limite ?? 20) >= 40;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
          Plano e assinatura
        </h1>

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr_300px]">
          {/* Plano Lojista */}
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
            <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
              Lojista
            </h2>
            <p className="font-[family-name:var(--font-mono)] text-3xl font-bold text-[#061430]">
              R$ 0 <span className="text-xs font-normal text-[#6B7A99]">/ mês por loja</span>
            </p>
            <ul className="space-y-2 text-sm text-[#1B2A4A]">
              <li>✓ 20 anúncios ativos</li>
              <li>✓ Perfil comercial e leads</li>
              <li>✓ Estatísticas básicas</li>
            </ul>
            <Button variant="secondary" disabled className="w-full">
              {isCrmAtivo ? "Plano base" : "Plano atual"}
            </Button>
          </section>

          {/* Plano CRM Completo */}
          <section className="rounded-xl border-2 border-[#F5622D] bg-white p-6 space-y-4">
            <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
              CRM Completo
            </h2>
            <p className="font-[family-name:var(--font-mono)] text-3xl font-bold text-[#061430]">
              R$ 399 <span className="text-xs font-normal text-[#6B7A99]">/ mês por loja</span>
            </p>
            <ul className="space-y-2 text-sm text-[#1B2A4A]">
              <li>✓ 40 anúncios ativos</li>
              <li>✓ Módulos do CRM (Fase 1)</li>
              <li>✓ Suporte de onboarding</li>
            </ul>
            <Button
              disabled={isCrmAtivo || assinando}
              onClick={handleAssinar}
              className="w-full"
            >
              {isCrmAtivo ? "Plano ativo (40 anúncios)" : assinando ? "Processando..." : "Assinar agora"}
            </Button>
          </section>

          {/* Resumo (Page 20) */}
          <aside className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
            <h2 className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
              Resumo
            </h2>
            <div className="space-y-2 text-sm text-[#1B2A4A]">
              <div className="flex justify-between">
                <span>CRM Completo</span>
                <span className="font-[family-name:var(--font-mono)] font-bold">R$ 399,00</span>
              </div>
              <div className="flex justify-between text-xs text-[#6B7A99]">
                <span>Impostos</span>
                <span>incluídos</span>
              </div>
              <div className="flex justify-between border-t border-[#E8ECF4] pt-2 font-bold text-[#061430]">
                <span>Total mensal</span>
                <span className="font-[family-name:var(--font-mono)]">R$ 399,00</span>
              </div>
            </div>
            <Button
              disabled={isCrmAtivo || assinando}
              onClick={handleAssinar}
              className="w-full"
            >
              Confirmar assinatura
            </Button>
          </aside>
        </div>

        {/* Forma de pagamento (Page 20) */}
        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
          <h2 className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
            Forma de pagamento
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["PIX", "BOLETO", "CARTAO"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFormaPagamento(m)}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${
                  formaPagamento === m
                    ? "border-2 border-[#F5622D] bg-[#FFF8F5] text-[#061430]"
                    : "border-[#C5CEDF] text-[#1B2A4A]"
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border ${
                    formaPagamento === m ? "border-[#F5622D] bg-[#F5622D]" : "border-[#C5CEDF]"
                  }`}
                />
                {m === "PIX" ? "Pix" : m === "BOLETO" ? "Boleto" : "Cartão"}
              </button>
            ))}
          </div>

          {resultado && (
            <div className="rounded-lg bg-[#E8F8F2] p-4 text-sm text-[#147A57]">
              Assinatura #{resultado.assinaturaId} criada ({resultado.planoCodigo} ·{" "}
              {resultado.limiteAnuncios} anúncios · Status: {resultado.status}).
            </div>
          )}
          {error && (
            <p className="rounded-lg bg-[#FEECEC] px-3 py-2 text-sm text-[#E5484D]">{error}</p>
          )}
        </section>

        {/* Faturas (Page 20) */}
        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
          <h2 className="mb-3 font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
            Faturas
          </h2>
          <div className="flex items-center justify-between border-b border-[#E8ECF4] py-3 text-sm">
            <span>Assinatura {isCrmAtivo ? "CRM Completo" : "Lojista Gratuito"}</span>
            <span className="font-[family-name:var(--font-mono)] font-bold">
              {isCrmAtivo ? "R$ 399,00" : "R$ 0,00"}
            </span>
            <StatusBadge variant="disponivel">{isCrmAtivo ? "Ativo" : "Gratuito"}</StatusBadge>
          </div>
        </section>
      </main>
    </div>
  );
}
