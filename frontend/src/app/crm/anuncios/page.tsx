"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type AnuncioCrmItem,
  type UsoAnuncios,
} from "@/lib/api";

export default function CrmAnunciosPage() {
  const router = useRouter();
  const [uso, setUso] = useState<UsoAnuncios | null>(null);
  const [anuncios, setAnuncios] = useState<AnuncioCrmItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usoRes, listRes] = await Promise.all([
        apiFetch<UsoAnuncios>("/crm/anuncios/uso", { auth: true }),
        apiFetch<AnuncioCrmItem[]>("/crm/anuncios", { auth: true }),
      ]);
      setUso(usoRes);
      setAnuncios(listRes);
      if (usoRes.disponiveis === 0) {
        setShowLimitModal(true);
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getStoredAuth()) {
      router.replace("/entrar");
      return;
    }
    loadData();
  }, [router, loadData]);

  const pct = uso ? Math.min(100, Math.round((uso.ativos / Math.max(1, uso.limite)) * 100)) : 0;
  const barColor = pct >= 100 ? "bg-[#E5484D]" : pct >= 80 ? "bg-[#F2B230]" : "bg-[#1FB784]";

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />

      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
            Anúncios e limites do plano
          </h1>
          <Link href="/crm/estoque/novo">
            <Button size="sm">+ Novo anúncio</Button>
          </Link>
        </div>

        {/* Medidor de uso (Page 15) */}
        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
                {uso && uso.limite >= 40 ? "Plano CRM Completo" : "Plano Lojista (gratuito)"}
              </p>
              <p className="text-xs text-[#6B7A99]">
                {uso?.limite ?? 20} anúncios ativos incluídos
              </p>
            </div>
            {(!uso || uso.limite < 40) && (
              <Link href="/crm/plano">
                <Button size="sm">Assinar CRM · 40 anúncios</Button>
              </Link>
            )}
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#E8ECF4]">
              <div className={`h-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#061430]">
              {uso?.ativos ?? 0} de {uso?.limite ?? 20}
            </span>
          </div>
        </section>

        {/* Tabela de anúncios */}
        <section className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E8ECF4] bg-[#F4F6FA] text-xs font-semibold text-[#6B7A99] uppercase">
                <tr>
                  <th className="px-5 py-3">Veículo</th>
                  <th className="px-5 py-3">Publicado em</th>
                  <th className="px-5 py-3">Preço</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#6B7A99]">
                      Carregando anúncios...
                    </td>
                  </tr>
                ) : anuncios.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#6B7A99]">
                      Nenhum anúncio publicado ainda.
                    </td>
                  </tr>
                ) : (
                  anuncios.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F4F6FA]/60">
                      <td className="px-5 py-3 font-semibold text-[#061430]">{a.titulo}</td>
                      <td className="px-5 py-3 text-[#6B7A99]">
                        {a.publicadoEm ? new Date(a.publicadoEm).toLocaleDateString("pt-BR") : "—"}
                      </td>
                      <td className="px-5 py-3 font-[family-name:var(--font-mono)] font-bold text-[#061430]">
                        {formatBRL(a.preco)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge variant={a.status === "ATIVO" ? "disponivel" : "reservado"}>
                          {a.status}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-3">
                        <Link
                          href={`/veiculo/${a.slug}`}
                          className="text-xs font-semibold text-[#3E7BFA] hover:underline"
                        >
                          Abrir no marketplace
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Modal de Limite Atingido (Page 15) */}
        {showLimitModal && uso && uso.disponiveis === 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061430]/55 p-4">
            <div className="w-full max-w-md rounded-2xl border-2 border-[#F5622D] bg-white p-6 text-center shadow-xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFE9E0] text-xl text-[#F5622D]">
                🔒
              </div>
              <h2 className="mt-4 font-[family-name:var(--font-poppins)] text-xl font-bold text-[#061430]">
                Limite de anúncios atingido
              </h2>
              <p className="mt-2 text-sm text-[#6B7A99]">
                Seu plano permite {uso.limite} anúncios ativos. Pause um anúncio ou assine o CRM para ter 40.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="secondary" onClick={() => setShowLimitModal(false)}>
                  Gerenciar anúncios
                </Button>
                <Link href="/crm/plano">
                  <Button>Assinar CRM</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
