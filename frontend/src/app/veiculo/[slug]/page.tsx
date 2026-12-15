"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button, Field, StatusBadge } from "@/components/ui";
import {
  apiFetch,
  type AnuncioPublico,
  type ContatoRevelado,
  formatBRL,
} from "@/lib/api";

export default function VeiculoDetalhePage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [anuncio, setAnuncio] = useState<AnuncioPublico | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [origem, setOrigem] = useState<"REVELAR_TELEFONE" | "WHATSAPP">("REVELAR_TELEFONE");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [consentimento, setConsentimento] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [revelado, setRevelado] = useState<ContatoRevelado | null>(null);

  useEffect(() => {
    apiFetch<AnuncioPublico>(`/public/anuncios/${slug}`)
      .then(setAnuncio)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleRevelar(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const resp = await apiFetch<ContatoRevelado>(`/public/anuncios/${slug}/contato`, {
        method: "POST",
        body: JSON.stringify({
          nome,
          email: email || undefined,
          telefone,
          origem,
          mensagem: `Interesse no veículo ${anuncio?.titulo ?? ""}`,
          consentimentoLgpd: consentimento,
        }),
      });
      setRevelado(resp);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao registrar contato");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Link href="/busca" className="text-sm font-semibold text-[#F5622D] hover:underline">
          ← Voltar aos resultados
        </Link>

        {loading ? (
          <div className="mt-6 rounded-xl border border-[#C5CEDF] bg-white p-8 text-[#6B7A99]">
            Carregando veículo...
          </div>
        ) : error && !anuncio ? (
          <div className="mt-6 rounded-xl border border-[#E5484D] bg-white p-8 text-[#E5484D]">
            {error}
          </div>
        ) : anuncio ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_400px]">
            <div className="space-y-6">
              <div className="flex h-80 items-center justify-center rounded-2xl bg-[#E8ECF4] text-sm font-semibold text-[#6B7A99] md:h-[420px]">
                Galeria de fotos do veículo
              </div>

              <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
                {anuncio.titulo}
              </h1>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  ["Ano", String(anuncio.anoModelo)],
                  ["Km", `${anuncio.km.toLocaleString("pt-BR")} km`],
                  ["Câmbio", anuncio.cambio],
                  ["Combustível", anuncio.combustivel],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-xl border border-[#C5CEDF] bg-white p-4"
                  >
                    <p className="text-xs font-semibold text-[#6B7A99]">{k}</p>
                    <p className="mt-1 text-base font-semibold text-[#1B2A4A]">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            <aside className="h-fit space-y-4 rounded-2xl border border-[#C5CEDF] bg-white p-6">
              <StatusBadge status="Disponível" label="Disponível" />
              <p className="font-[family-name:var(--font-poppins)] text-4xl font-bold text-[#F5622D]">
                {formatBRL(anuncio.preco)}
              </p>
              {anuncio.valorFipe ? (
                <p className="text-sm font-semibold text-[#1FB784]">
                  Tabela FIPE: {formatBRL(anuncio.valorFipe)}
                </p>
              ) : null}
              <p className="text-sm text-[#6B7A99]">
                {anuncio.cidade}, {anuncio.uf}
              </p>

              {revelado ? (
                <div className="space-y-2 rounded-xl border border-[#F5622D] bg-[#FFE9E0] p-4">
                  <p className="text-xs font-bold text-[#F5622D] uppercase">Contato liberado</p>
                  <p className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#1B2A4A]">
                    {revelado.telefoneContato ?? "Contato enviado"}
                  </p>
                  <p className="text-sm text-[#6B7A99]">
                    {revelado.nomeAnunciante}
                    {revelado.emailContato ? ` • ${revelado.emailContato}` : ""}
                  </p>
                </div>
              ) : showForm ? (
                <form onSubmit={handleRevelar} className="space-y-3 border-t border-[#C5CEDF] pt-4">
                  <Field
                    label="Seu nome"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Marcos Oliveira"
                  />
                  <Field
                    label="Seu telefone / WhatsApp"
                    required
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(11) 99999-8888"
                  />
                  <Field
                    label="E-mail (opcional)"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                  />
                  <label className="flex items-start gap-2 text-xs text-[#6B7A99]">
                    <input
                      type="checkbox"
                      checked={consentimento}
                      onChange={(e) => setConsentimento(e.target.checked)}
                      required
                      className="mt-0.5"
                    />
                    Concordo em compartilhar meu contato com o anunciante (LGPD).
                  </label>
                  {error ? <p className="text-sm font-semibold text-[#E5484D]">{error}</p> : null}
                  <Button type="submit" disabled={submitting} className="w-full">
                    {submitting ? "Liberando..." : "Confirmar e ver telefone"}
                  </Button>
                </form>
              ) : (
                <div className="space-y-3 pt-2">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => {
                      setOrigem("REVELAR_TELEFONE");
                      setShowForm(true);
                    }}
                  >
                    Ver telefone do vendedor
                  </Button>
                  <Button
                    type="button"
                    variant="escuro"
                    className="w-full"
                    onClick={() => {
                      setOrigem("WHATSAPP");
                      setShowForm(true);
                    }}
                  >
                    Falar no WhatsApp
                  </Button>
                  <p className="text-xs text-[#6B7A99]">
                    O número real nunca é exposto antes do registro do lead (proteção anti-robô e LGPD).
                  </p>
                </div>
              )}
            </aside>
          </div>
        ) : null}
      </main>
    </div>
  );
}
