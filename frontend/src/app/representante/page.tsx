"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRLDecimal,
  getStoredAuth,
  setStoredAuth,
  type ExtratoRepresentante,
} from "@/lib/api";

type RepSection = "carteira" | "extrato" | "vincular" | "regras" | "perfil";

const REP_MENU: { id: RepSection; label: string }[] = [
  { id: "carteira", label: "Carteira" },
  { id: "extrato", label: "Extrato" },
  { id: "vincular", label: "Vincular loja" },
  { id: "regras", label: "Regras" },
  { id: "perfil", label: "Perfil" },
];

export default function RepresentantePage() {
  const router = useRouter();
  const [section, setSection] = useState<RepSection>("extrato");
  const [extrato, setExtrato] = useState<ExtratoRepresentante | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth) {
      router.replace("/entrar");
      return;
    }
    apiFetch<ExtratoRepresentante>("/representante/extrato", { auth: true })
      .then(setExtrato)
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : "Acesso exclusivo para representantes cadastrados."
        )
      )
      .finally(() => setLoading(false));
  }, [router]);

  function copyCodigo() {
    if (!extrato) return;
    navigator.clipboard.writeText(extrato.codigoIndicacao);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLogout() {
    setStoredAuth(null);
    router.push("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      {/* Sidebar matching Page 21 */}
      <aside className="flex w-full shrink-0 flex-col bg-[#061430] p-6 text-white lg:min-h-screen lg:w-60">
        <div className="pb-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold text-white"
          >
            <span className="inline-block h-5 w-5 -skew-x-12 rounded-sm bg-[#F5622D]" />
            <span>ZUVVI</span>
          </Link>
          <p className="mt-2 text-xs font-bold tracking-[0.18em] text-[#8FA3C4] uppercase">
            Representante
          </p>
        </div>

        <div className="mb-4 h-px bg-[#22406F]" />

        <nav aria-label="Menu Representante" className="flex flex-1 flex-row flex-wrap gap-1.5 lg:flex-col">
          {REP_MENU.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-3.5 text-left text-sm font-semibold transition ${
                  active
                    ? "border border-[#F5622D]/60 bg-[#112B57] text-white"
                    : "text-[#B9C6DE] hover:bg-[#0B1F44] hover:text-white"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-sm border ${
                    active ? "border-[#F5622D] bg-[#F5622D]" : "border-[#5D74A0]"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 flex flex-col gap-2 border-t border-[#22406F] pt-4">
          <Link
            href="/"
            className="flex min-h-10 items-center justify-center rounded-lg border border-[#3A5588] px-3 text-xs font-semibold text-[#B9C6DE] hover:border-[#F5622D] hover:text-white"
          >
            Voltar ao Marketplace
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-10 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#8FA3C4] hover:text-white"
          >
            Sair da conta
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 space-y-6">
        {loading ? (
          <p className="text-sm text-[#6B7A99]">Carregando portal do representante...</p>
        ) : error ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-8">
            <h1 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#061430]">
              Portal do Representante
            </h1>
            <p className="mt-2 text-sm text-[#E5484D]">{error}</p>
            <Link href="/entrar" className="mt-4 inline-block">
              <Button size="sm">Entrar como representante</Button>
            </Link>
          </div>
        ) : extrato ? (
          <>
            {section === "extrato" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
                      Extrato de comissões
                    </h1>
                    <p className="text-sm text-[#6B7A99]">
                      {extrato.nome} · Código {extrato.codigoIndicacao}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={copyCodigo}>
                    {copied ? "Código copiado!" : `Copiar ${extrato.codigoIndicacao}`}
                  </Button>
                </div>

                {/* 4 KPIs (Page 21) */}
                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
                    <p className="text-xs font-semibold text-[#6B7A99]">A liberar (carência)</p>
                    <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#061430]">
                      {formatBRLDecimal(extrato.totalALiberar)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
                    <p className="text-xs font-semibold text-[#6B7A99]">Disponível</p>
                    <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#147A57]">
                      {formatBRLDecimal(extrato.totalDisponivel)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
                    <p className="text-xs font-semibold text-[#6B7A99]">Pago no mês</p>
                    <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#3E7BFA]">
                      {formatBRLDecimal(extrato.totalPago)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#C5CEDF] bg-white p-5">
                    <p className="text-xs font-semibold text-[#6B7A99]">Saldo líquido</p>
                    <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#061430]">
                      {formatBRLDecimal(extrato.saldoLiquido)}
                    </p>
                  </div>
                </section>

                {/* Lançamentos imutáveis (Page 21) */}
                <section className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white">
                  <div className="border-b border-[#E8ECF4] px-6 py-4">
                    <h2 className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
                      Lançamentos
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F4F6FA] text-xs font-semibold text-[#6B7A99] uppercase">
                        <tr>
                          <th className="px-5 py-3">Parcela</th>
                          <th className="px-5 py-3">Tipo</th>
                          <th className="px-5 py-3">Pagamento base</th>
                          <th className="px-5 py-3">Percentual</th>
                          <th className="px-5 py-3">Comissão</th>
                          <th className="px-5 py-3">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8ECF4]">
                        {extrato.lancamentos.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-8 text-center text-[#6B7A99]">
                              Nenhum lançamento registrado ainda. Compartilhe seu código de indicação com lojas!
                            </td>
                          </tr>
                        ) : (
                          extrato.lancamentos.map((l) => (
                            <tr key={l.id}>
                              <td className="px-5 py-3 font-semibold text-[#061430]">
                                {l.numeroParcela}ª
                              </td>
                              <td className="px-5 py-3 text-xs font-semibold text-[#6B7A99]">
                                {l.tipo}
                              </td>
                              <td className="px-5 py-3 font-[family-name:var(--font-mono)]">
                                {formatBRLDecimal(l.valorBase)}
                              </td>
                              <td className="px-5 py-3">{l.percentual}%</td>
                              <td
                                className={`px-5 py-3 font-[family-name:var(--font-mono)] font-bold ${
                                  l.tipo === "REVERSAO" ? "text-[#E5484D]" : "text-[#147A57]"
                                }`}
                              >
                                {l.tipo === "REVERSAO" ? "− " : "+ "}
                                {formatBRLDecimal(Math.abs(l.valor))}
                              </td>
                              <td className="px-5 py-3">
                                <StatusBadge
                                  variant={
                                    l.estadoAtual === "DISPONIVEL"
                                      ? "disponivel"
                                      : l.estadoAtual === "REVERTIDO"
                                      ? "erro"
                                      : l.estadoAtual === "PAGO"
                                      ? "info"
                                      : "reservado"
                                  }
                                >
                                  {l.estadoAtual}
                                </StatusBadge>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Regra vigente (Page 21) */}
                <section className="rounded-xl border border-[#F5622D]/40 bg-[#FFF8F5] p-5 space-y-1">
                  <h3 className="font-[family-name:var(--font-poppins)] text-sm font-bold text-[#061430]">
                    Regra vigente
                  </h3>
                  <p className="text-sm text-[#1B2A4A]">
                    50% da 1ª mensalidade + 10% da 2ª à 12ª. Termina após o 12º pagamento válido.
                  </p>
                  <p className="text-xs text-[#6B7A99]">
                    Estorno gera lançamento de reversão ligado ao original; nada é apagado.
                  </p>
                  <p className="text-xs font-semibold text-[#F5622D]">
                    Repasse exige documento fiscal válido (MEI/PJ).
                  </p>
                </section>
              </>
            )}

            {section === "carteira" && (
              <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
                <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
                  Carteira de lojas
                </h1>
                <p className="text-sm text-[#6B7A99]">
                  Lojas vinculadas ao código <strong>{extrato.codigoIndicacao}</strong> aparecem aqui
                  assim que concluem o cadastro com indicação.
                </p>
                <div className="rounded-lg bg-[#F4F6FA] p-4 text-sm text-[#1B2A4A]">
                  Total de lançamentos gerados pela carteira:{" "}
                  <strong>{extrato.lancamentos.length}</strong>
                </div>
              </section>
            )}

            {section === "vincular" && (
              <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
                <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
                  Vincular loja
                </h1>
                <p className="text-sm text-[#6B7A99]">
                  Informe este código no cadastro da loja ou envie o link direto:
                </p>
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#F5622D] bg-[#FFF8F5] p-4">
                  <span className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#061430]">
                    {extrato.codigoIndicacao}
                  </span>
                  <Button size="sm" onClick={copyCodigo}>
                    {copied ? "Copiado!" : "Copiar código"}
                  </Button>
                </div>
              </section>
            )}

            {section === "regras" && (
              <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-3">
                <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
                  Regras e carência
                </h1>
                <ul className="list-disc space-y-2 pl-5 text-sm text-[#1B2A4A]">
                  <li>50% sobre a 1ª mensalidade paga confirmada pelo gateway.</li>
                  <li>10% sobre as mensalidades da 2ª à 12ª (teto de 12 pagamentos por loja).</li>
                  <li>Estorno ou chargeback gera lançamento de reversão negativo imutável.</li>
                  <li>Alterações de tabela valem apenas para novas assinaturas vinculadas.</li>
                </ul>
              </section>
            )}

            {section === "perfil" && (
              <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-3">
                <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
                  Perfil e documento fiscal
                </h1>
                <p className="text-sm text-[#1B2A4A]">
                  <strong>Nome:</strong> {extrato.nome}
                </p>
                <p className="text-sm text-[#1B2A4A]">
                  <strong>Código de indicação:</strong> {extrato.codigoIndicacao}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#1B2A4A]">Status fiscal (MEI/PJ):</span>
                  <StatusBadge variant={extrato.statusFiscal === "VALIDO" ? "disponivel" : "reservado"}>
                    {extrato.statusFiscal}
                  </StatusBadge>
                </div>
              </section>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
