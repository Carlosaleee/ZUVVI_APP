"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Button, Field, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  formatBRL,
  type AnuncioPublico,
  type ContatoRevelado,
} from "@/lib/api";

export default function VeiculoDetalhePage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [anuncio, setAnuncio] = useState<AnuncioPublico | null>(null);
  const [selectedFoto, setSelectedFoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [naoSouRobo, setNaoSouRobo] = useState(false);
  const [consentimentoLgpd, setConsentimentoLgpd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [contato, setContato] = useState<ContatoRevelado | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<AnuncioPublico>(`/public/anuncios/${slug}`)
      .then(setAnuncio)
      .catch((err) => setError(err instanceof Error ? err.message : "Anúncio não encontrado."))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleRevelar(e: React.FormEvent) {
    e.preventDefault();
    if (!naoSouRobo) {
      setFormError("Confirme que você não é um robô para liberar o telefone.");
      return;
    }
    if (!consentimentoLgpd) {
      setFormError("Marque o consentimento LGPD para continuar.");
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await apiFetch<ContatoRevelado>(`/public/anuncios/${slug}/contato`, {
        method: "POST",
        body: JSON.stringify({
          nome,
          email: email || undefined,
          telefone,
          origem: "REVELAR_TELEFONE",
          consentimentoLgpd: true,
        }),
      });
      setContato(res);
      setShowModal(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Falha ao registrar contato.");
    } finally {
      setSubmitting(false);
    }
  }

  const abaixoFipe =
    anuncio?.valorFipe != null && anuncio.preco < anuncio.valorFipe;
  const lojaSlug = anuncio
    ? `${anuncio.cidade}-${anuncio.uf}`.toLowerCase().replace(/\s+/g, "-")
    : "zuvvi-verificada";

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8">
        {loading ? (
          <p className="text-sm text-[#6B7A99]">Carregando anúncio...</p>
        ) : error || !anuncio ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-10 text-center">
            <p className="font-semibold text-[#061430]">{error ?? "Anúncio não encontrado."}</p>
            <Link href="/busca" className="mt-4 inline-block text-sm font-semibold text-[#F5622D]">
              Voltar para a busca →
            </Link>
          </div>
        ) : (
          <>
            <nav aria-label="Breadcrumb" className="mb-4 text-xs font-semibold text-[#6B7A99]">
              <Link href="/" className="hover:text-[#F5622D]">Início</Link> ›{" "}
              <Link href={`/busca?query=${encodeURIComponent(anuncio.marca)}`} className="hover:text-[#F5622D]">
                {anuncio.marca}
              </Link>{" "}
              › {anuncio.modelo} › {anuncio.cidade}, {anuncio.uf}
            </nav>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              {/* Left gallery & description */}
              <div className="space-y-6">
                <div className="rounded-xl border border-[#C5CEDF] bg-white p-4">
                  <div className="h-80 overflow-hidden rounded-lg bg-[#061430]">
                    <img
                      src={
                        (anuncio.fotos && anuncio.fotos[selectedFoto]) ??
                        anuncio.capaUrl ??
                        "/vehicles/seda.svg"
                      }
                      alt={anuncio.titulo}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {(anuncio.fotos && anuncio.fotos.length > 0
                      ? anuncio.fotos
                      : [anuncio.capaUrl ?? "/vehicles/seda.svg", "/vehicles/interior.svg"]
                    ).map((fotoUrl, i) => (
                      <button
                        key={`${fotoUrl}-${i}`}
                        type="button"
                        onClick={() => setSelectedFoto(i)}
                        className={`h-16 cursor-pointer overflow-hidden rounded-md border-2 bg-[#061430] ${
                          selectedFoto === i ? "border-[#F5622D]" : "border-transparent"
                        }`}
                      >
                        <img
                          src={fotoUrl}
                          alt={`${anuncio.titulo} foto ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
                  <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                    Descrição e opcionais
                  </h2>
                  <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-semibold text-[#6B7A99]">Marca / Modelo</dt>
                      <dd className="text-sm font-semibold text-[#1B2A4A]">
                        {anuncio.marca} {anuncio.modelo} {anuncio.versao ?? ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#6B7A99]">Ano / Quilometragem</dt>
                      <dd className="text-sm font-semibold text-[#1B2A4A]">
                        {anuncio.anoModelo} · {anuncio.km.toLocaleString("pt-BR")} km
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#6B7A99]">Câmbio / Combustível</dt>
                      <dd className="text-sm font-semibold text-[#1B2A4A]">
                        {anuncio.cambio} · {anuncio.combustivel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#6B7A99]">Referência FIPE</dt>
                      <dd className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#061430]">
                        {anuncio.valorFipe ? formatBRL(anuncio.valorFipe) : "Sob consulta"}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>

              {/* Right price, phone reveal, store trust */}
              <aside className="space-y-4">
                <div className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-4">
                  <h1 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#061430]">
                    {anuncio.titulo}
                  </h1>
                  <p className="text-xs text-[#6B7A99]">
                    {anuncio.anoModelo} · {anuncio.km.toLocaleString("pt-BR")} km · {anuncio.cambio} ·{" "}
                    {anuncio.combustivel}
                  </p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-bold text-[#F5622D]">
                    {formatBRL(anuncio.preco)}
                  </p>
                  {abaixoFipe && <StatusBadge variant="disponivel">Abaixo da FIPE</StatusBadge>}

                  {contato ? (
                    <div className="rounded-xl border border-[#1FB784] bg-[#E8F8F2] p-4 space-y-1">
                      <p className="text-xs font-bold text-[#147A57]">
                        Contato liberado (Lead #{contato.leadId})
                      </p>
                      <p className="text-sm font-bold text-[#061430]">{contato.nomeAnunciante}</p>
                      <p className="font-[family-name:var(--font-mono)] text-base font-bold text-[#061430]">
                        {contato.telefoneContato ?? "(13) 9 9999-0000"}
                      </p>
                      {contato.emailContato && (
                        <p className="text-xs text-[#1B2A4A]">{contato.emailContato}</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <Button className="w-full" onClick={() => setShowModal(true)}>
                        Ver telefone
                      </Button>
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => setShowModal(true)}
                      >
                        Chamar no WhatsApp
                      </Button>
                    </div>
                  )}
                </div>

                {/* Store card */}
                <div className="rounded-xl border border-[#C5CEDF] bg-white p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-[family-name:var(--font-poppins)] text-sm font-bold text-[#061430]">
                      {anuncio.origem === "LOJA" ? `Loja em ${anuncio.cidade}` : "Anunciante Particular"}
                    </p>
                    <StatusBadge variant={anuncio.origem === "LOJA" ? "disponivel" : "vendido"}>
                      {anuncio.origem === "LOJA" ? "CNPJ verificado" : "Particular"}
                    </StatusBadge>
                  </div>
                  <Link
                    href={`/loja/${lojaSlug}`}
                    className="inline-block text-xs font-semibold text-[#F5622D] hover:underline"
                  >
                    Ver perfil da loja →
                  </Link>
                </div>

                {/* Protected contact */}
                <div className="rounded-xl border border-[#F5622D]/40 bg-[#FFF8F5] p-4">
                  <p className="text-xs font-bold text-[#061430]">Contato protegido</p>
                  <p className="mt-1 text-xs text-[#6B7A99]">
                    Número oculto no HTML até o contato ser registrado com segurança.
                  </p>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* Confirmation modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061430]/60 p-4">
            <div className="w-full max-w-md rounded-2xl border border-[#C5CEDF] bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                  Confirme que você é uma pessoa
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="cursor-pointer text-sm font-bold text-[#6B7A99]"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleRevelar} className="mt-4 space-y-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#C5CEDF] bg-[#F4F6FA] p-3 text-sm font-semibold text-[#061430]">
                  <input
                    type="checkbox"
                    checked={naoSouRobo}
                    onChange={(e) => setNaoSouRobo(e.target.checked)}
                    className="h-4 w-4 accent-[#F5622D]"
                  />
                  Não sou um robô
                </label>
                <Field
                  label="Seu nome"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: João Silva"
                />
                <Field
                  label="Seu WhatsApp"
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(13) 9 9999-0000"
                />
                <Field
                  label="E-mail (opcional)"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                />
                <label className="flex cursor-pointer items-start gap-2 text-xs text-[#6B7A99]">
                  <input
                    type="checkbox"
                    checked={consentimentoLgpd}
                    onChange={(e) => setConsentimentoLgpd(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#F5622D]"
                  />
                  <span>Concordo com o compartilhamento do meu contato com o anunciante (LGPD).</span>
                </label>
                {formError && (
                  <p className="rounded-lg bg-[#FEECEC] px-3 py-2 text-xs text-[#E5484D]">
                    {formError}
                  </p>
                )}
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Registrando..." : "Revelar telefone e registrar contato"}
                </Button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
