"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  type ExtratoRepresentante,
  formatBRLDecimal,
  getStoredAuth,
} from "@/lib/api";

export default function RepresentantePage() {
  const [extrato, setExtrato] = useState<ExtratoRepresentante | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth?.accessToken) {
      setError("Faça login com uma conta de representante para visualizar o extrato.");
      return;
    }
    apiFetch<ExtratoRepresentante>("/representante/extrato", { auth: true })
      .then(setExtrato)
      .catch((err: Error) => setError(err.message));
  }, []);

  function copiarCodigo() {
    if (!extrato?.codigoIndicacao) return;
    navigator.clipboard?.writeText(extrato.codigoIndicacao);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="Rede Comercial" />

      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
              Portal do Representante
            </h1>
            <p className="mt-1 text-[#6B7A99]">
              {extrato
                ? `${extrato.nome} • ${extrato.codigoIndicacao} • 50% na 1ª mensalidade + 10% da 2ª à 12ª`
                : "50% na 1ª mensalidade + 10% da 2ª à 12ª (livro imutável)"}
            </p>
          </div>
          {extrato ? (
            <Button onClick={copiarCodigo}>
              {copiado ? "Código copiado!" : `Copiar código: ${extrato.codigoIndicacao}`}
            </Button>
          ) : null}
        </div>

        {error ? (
          <div className="rounded-xl border border-[#F5622D] bg-[#FFE9E0] p-4 text-sm font-semibold text-[#1B2A4A]">
            {error}{" "}
            <Link href="/entrar" className="text-[#F5622D] underline">
              Entrar como representante
            </Link>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Disponível p/ saque</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#1FB784]">
              {formatBRLDecimal(extrato?.totalDisponivel ?? 0)}
            </p>
          </div>
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Em carência (30d)</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F2B230]">
              {formatBRLDecimal(extrato?.totalALiberar ?? 0)}
            </p>
          </div>
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Total pago</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#1B2A4A]">
              {formatBRLDecimal(extrato?.totalPago ?? 0)}
            </p>
          </div>
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
            <p className="text-sm font-semibold text-[#6B7A99]">Saldo acumulado</p>
            <p className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F5622D]">
              {formatBRLDecimal(extrato?.saldoLiquido ?? 0)}
            </p>
          </div>
        </div>

        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
          <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#1B2A4A]">
            Extrato auditável de comissões (livro imutável)
          </h2>

          <div className="mt-4 overflow-x-auto rounded-lg border border-[#C5CEDF]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#E8ECF4] text-xs font-semibold text-[#6B7A99] uppercase">
                <tr>
                  <th className="px-4 py-3">Parcela</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Base</th>
                  <th className="px-4 py-3">Regra</th>
                  <th className="px-4 py-3">Comissão</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C5CEDF]">
                {!extrato || extrato.lancamentos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#6B7A99]">
                      Nenhum lançamento de comissão registrado.
                    </td>
                  </tr>
                ) : (
                  extrato.lancamentos.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 font-semibold text-[#1B2A4A]">
                        {l.numeroParcela}ª / 12
                      </td>
                      <td className="px-4 py-3 text-[#6B7A99]">{l.tipo}</td>
                      <td className="px-4 py-3 text-[#6B7A99]">
                        {formatBRLDecimal(l.valorBase)}
                      </td>
                      <td className="px-4 py-3 text-[#6B7A99]">{l.percentual}%</td>
                      <td
                        className={`px-4 py-3 font-bold ${
                          l.valor < 0 ? "text-[#E5484D]" : "text-[#1FB784]"
                        }`}
                      >
                        {formatBRLDecimal(l.valor)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={l.estadoAtual} />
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
