"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  getStoredAuth,
  type AnuncioCrmItem,
  type LeadItem,
} from "@/lib/api";

export default function MeusAnunciosPage() {
  const [logged, setLogged] = useState(false);
  const [anuncios, setAnuncios] = useState<AnuncioCrmItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth) {
      setLogged(false);
      setLoading(false);
      return;
    }
    setLogged(true);
    const anunciosPath = auth.usuario.lojaId ? "/crm/anuncios" : "/particular/anuncios";
    Promise.all([
      apiFetch<AnuncioCrmItem[]>(anunciosPath, { auth: true }).catch(() => []),
      auth.usuario.lojaId
        ? apiFetch<LeadItem[]>("/crm/leads", { auth: true }).catch(() => [])
        : Promise.resolve([]),
    ])
      .then(([anunciosRes, leadsRes]) => {
        setAnuncios(anunciosRes);
        setLeads(leadsRes);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Meus anúncios e interessados
            </h1>
            <p className="text-sm text-[#6B7A99]">
              Acompanhe seus veículos publicados e os contatos registrados no marketplace.
            </p>
          </div>
          <Link href="/anunciar">
            <Button>+ Novo anúncio</Button>
          </Link>
        </div>

        {!logged ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-10 text-center">
            <p className="font-semibold text-[#061430]">
              Entre na sua conta para visualizar seus anúncios e interessados.
            </p>
            <Link href="/entrar" className="mt-4 inline-block">
              <Button>Entrar agora</Button>
            </Link>
          </div>
        ) : loading ? (
          <p className="text-sm text-[#6B7A99]">Carregando seus anúncios...</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
              <h2 className="mb-4 font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                Anúncios ({anuncios.length})
              </h2>
              {anuncios.length === 0 ? (
                <div className="rounded-lg bg-[#F4F6FA] p-6 text-center">
                  <p className="text-sm text-[#6B7A99]">Nenhum anúncio publicado ainda.</p>
                  <Link href="/anunciar" className="mt-3 inline-block text-sm font-semibold text-[#F5622D]">
                    Publicar primeiro veículo →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {anuncios.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border border-[#E8ECF4] p-4"
                    >
                      <div>
                        <p className="font-semibold text-[#061430]">{a.titulo}</p>
                        <p className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#F5622D]">
                          {formatBRL(a.preco)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge variant={a.status === "ATIVO" ? "disponivel" : "reservado"}>
                          {a.status}
                        </StatusBadge>
                        <Link
                          href={`/veiculo/${a.slug}`}
                          className="text-xs font-semibold text-[#3E7BFA] hover:underline"
                        >
                          Ver
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
              <h2 className="mb-4 font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                Interessados ({leads.length})
              </h2>
              {leads.length === 0 ? (
                <div className="rounded-lg bg-[#F4F6FA] p-6 text-center text-sm text-[#6B7A99]">
                  Nenhum interessado registrado ainda.
                </div>
              ) : (
                <div className="space-y-3">
                  {leads.map((lead) => (
                    <div key={lead.id} className="rounded-lg border border-[#E8ECF4] p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-[#061430]">{lead.nome}</p>
                        <StatusBadge variant="info">{lead.status}</StatusBadge>
                      </div>
                      <p className="mt-1 text-xs text-[#6B7A99]">
                        Origem: {lead.origem} · {new Date(lead.criadoEm).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
