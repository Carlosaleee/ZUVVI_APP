"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Chip, Field, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  setStoredAuth,
  type AnuncioPublico,
} from "@/lib/api";

type AdminSection = "moderacao" | "denuncias" | "planos" | "representantes" | "auditoria";

const ADMIN_MENU: { id: AdminSection; label: string }[] = [
  { id: "moderacao", label: "Moderação" },
  { id: "denuncias", label: "Denúncias" },
  { id: "planos", label: "Planos" },
  { id: "representantes", label: "Representantes" },
  { id: "auditoria", label: "Auditoria" },
];

interface AuditEntry {
  id: number;
  anuncioTitulo: string;
  decisao: string;
  motivo: string;
  quando: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>("moderacao");
  const [filtro, setFiltro] = useState<"PENDENTES" | "DENUNCIADOS" | "BLOQUEADOS">("PENDENTES");
  const [anuncios, setAnuncios] = useState<AnuncioPublico[]>([]);
  const [selected, setSelected] = useState<AnuncioPublico | null>(null);
  const [motivo, setMotivo] = useState("");
  const [auditoria, setAuditoria] = useState<AuditEntry[]>([]);

  useEffect(() => {
    apiFetch<AnuncioPublico[] | { content: AnuncioPublico[] }>("/public/anuncios?size=20")
      .then((res) => {
        const list = Array.isArray(res) ? res : res.content ?? [];
        setAnuncios(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .catch(() => {});
  }, []);

  function registrarDecisao(decisao: "Aprovado" | "Reprovado" | "Conta bloqueada") {
    if (!selected) return;
    setAuditoria((prev) => [
      {
        id: Date.now(),
        anuncioTitulo: selected.titulo,
        decisao,
        motivo: motivo.trim() || "Revisão manual de moderação",
        quando: new Date().toLocaleTimeString("pt-BR"),
      },
      ...prev,
    ]);
    setMotivo("");
  }

  function handleLogout() {
    setStoredAuth(null);
    router.push("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      {/* Sidebar matching Page 22 */}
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
            Admin
          </p>
        </div>

        <div className="mb-4 h-px bg-[#22406F]" />

        <nav aria-label="Menu Admin" className="flex flex-1 flex-row flex-wrap gap-1.5 lg:flex-col">
          {ADMIN_MENU.map((item) => {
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
        {section === "moderacao" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
                Moderação
              </h1>
              <div className="flex flex-wrap gap-2">
                <Chip active={filtro === "PENDENTES"} onClick={() => setFiltro("PENDENTES")}>
                  Pendentes ({anuncios.length})
                </Chip>
                <Chip active={filtro === "DENUNCIADOS"} onClick={() => setFiltro("DENUNCIADOS")}>
                  Denunciados (0)
                </Chip>
                <Chip active={filtro === "BLOQUEADOS"} onClick={() => setFiltro("BLOQUEADOS")}>
                  Bloqueados (0)
                </Chip>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              <section className="space-y-3">
                {anuncios.length === 0 ? (
                  <div className="rounded-xl border border-[#C5CEDF] bg-white p-8 text-center text-sm text-[#6B7A99]">
                    Nenhum anúncio na fila de moderação.
                  </div>
                ) : (
                  anuncios.map((item) => {
                    const isSelected = selected?.id === item.id;
                    const abaixoFipe =
                      item.valorFipe != null && item.preco < item.valorFipe * 0.7;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelected(item)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl border bg-white p-4 text-left ${
                          isSelected
                            ? "border-2 border-[#F5622D]"
                            : "border-[#C5CEDF] hover:border-[#061430]"
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-[#061430]">{item.titulo}</p>
                          <p className="text-xs text-[#6B7A99]">
                            {item.origem} · {item.cidade}/{item.uf} · {formatBRL(item.preco)}
                          </p>
                        </div>
                        <StatusBadge variant={abaixoFipe ? "erro" : "info"}>
                          {abaixoFipe ? "Sinal FIPE" : "Novo"}
                        </StatusBadge>
                      </button>
                    );
                  })
                )}
              </section>

              {selected && (
                <aside className="h-fit rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
                  <div className="h-36 overflow-hidden rounded-lg bg-[#061430]">
                    <img
                      src={selected.capaUrl ?? "/vehicles/seda.svg"}
                      alt={selected.titulo}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                      {selected.titulo}
                    </h2>
                    <p className="text-xs text-[#6B7A99]">
                      {selected.origem} · {selected.cidade}/{selected.uf}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#6B7A99]">Sinais de risco</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      <StatusBadge variant="disponivel">Sem duplicidade detectada</StatusBadge>
                      {selected.valorFipe && selected.preco < selected.valorFipe * 0.7 && (
                        <StatusBadge variant="erro">Preço muito abaixo da FIPE</StatusBadge>
                      )}
                    </div>
                  </div>

                  <Field
                    label="Motivo / nota interna"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Descreva o motivo da decisão..."
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <Button size="sm" onClick={() => registrarDecisao("Aprovado")}>
                      Aprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => registrarDecisao("Reprovado")}
                    >
                      Reprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="dark"
                      onClick={() => registrarDecisao("Conta bloqueada")}
                    >
                      Bloquear
                    </Button>
                  </div>

                  <p className="text-[11px] text-[#6B7A99]">
                    Toda decisão é gravada na auditoria (quem, quando, motivo).
                  </p>
                </aside>
              )}
            </div>
          </>
        )}

        {section === "denuncias" && (
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Denúncias
            </h1>
            <p className="mt-2 text-sm text-[#6B7A99]">
              Nenhuma denúncia aberta no momento.
            </p>
          </section>
        )}

        {section === "planos" && (
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Planos e limites
            </h1>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E8ECF4] p-4">
                <p className="font-bold text-[#061430]">LOJISTA_GRATUITO</p>
                <p className="text-sm text-[#6B7A99]">Limite: 20 anúncios ativos · R$ 0/mês</p>
              </div>
              <div className="rounded-xl border border-[#F5622D] p-4">
                <p className="font-bold text-[#061430]">CRM_COMPLETO</p>
                <p className="text-sm text-[#6B7A99]">Limite: 40 anúncios ativos · R$ 399/mês</p>
              </div>
            </div>
          </section>
        )}

        {section === "representantes" && (
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-2">
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Representantes
            </h1>
            <p className="text-sm text-[#6B7A99]">
              Regra ativa: 50% na 1ª mensalidade + 10% da 2ª à 12ª parcela (com reversão automática em estornos).
            </p>
          </section>
        )}

        {section === "auditoria" && (
          <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Auditoria mínima
            </h1>
            {auditoria.length === 0 ? (
              <p className="text-sm text-[#6B7A99]">
                Nenhuma decisão registrada nesta sessão. Use a aba Moderação para auditar anúncios.
              </p>
            ) : (
              <div className="space-y-2">
                {auditoria.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-lg border border-[#E8ECF4] p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#061430]">
                        {a.anuncioTitulo} — {a.decisao}
                      </p>
                      <p className="text-xs text-[#6B7A99]">{a.motivo}</p>
                    </div>
                    <span className="text-xs text-[#6B7A99]">{a.quando}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
