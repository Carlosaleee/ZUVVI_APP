"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button, Chip, Field, StatusBadge } from "@/components/ui";
import { apiFetch, formatBRL, getStoredAuth, type AuthResponse } from "@/lib/api";

const STEPS = [
  { num: 1, label: "Veículo" },
  { num: 2, label: "Fotos" },
  { num: 3, label: "Preço" },
  { num: 4, label: "Revisar" },
];

export default function AnunciarPage() {
  const router = useRouter();
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [step, setStep] = useState(1);

  const [marca, setMarca] = useState("Toyota");
  const [modelo, setModelo] = useState("Corolla");
  const [versao, setVersao] = useState("XEi 2.0");
  const [anoFabricacao, setAnoFabricacao] = useState("2021");
  const [anoModelo, setAnoModelo] = useState("2021");
  const [km, setKm] = useState("42000");
  const [cambio, setCambio] = useState("AUTOMATICO");
  const [combustivel, setCombustivel] = useState("FLEX");
  const [placa, setPlaca] = useState("");
  const [cidade, setCidade] = useState("Registro");
  const [uf, setUf] = useState("SP");

  const [fotos, setFotos] = useState<string[]>([
    "foto-frente.jpg",
    "foto-lateral.jpg",
    "foto-interior.jpg",
  ]);
  const [precoVenda, setPrecoVenda] = useState("109900");
  const [receberPropostasLojas, setReceberPropostasLojas] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successSlug, setSuccessSlug] = useState<string | null>(null);

  useEffect(() => {
    setAuth(getStoredAuth());
  }, []);

  function addPhotoSlot() {
    if (fotos.length >= 10) return;
    setFotos((prev) => [...prev, `foto-${prev.length + 1}.jpg`]);
  }

  function removePhoto(index: number) {
    setFotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function handlePublish() {
    if (!auth) {
      router.push("/entrar?tab=cadastro-particular");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (auth.usuario.lojaId) {
        const veiculo = await apiFetch<{ id: number }>("/crm/veiculos", {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            marca,
            modelo,
            versao: versao || null,
            placa: placa || null,
            anoFabricacao: Number(anoFabricacao),
            anoModelo: Number(anoModelo),
            km: Number(km),
            cambio,
            combustivel,
            precoVenda: Number(precoVenda),
          }),
        });
        const anuncio = await apiFetch<{ slug: string }>("/crm/anuncios/publicar", {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            veiculoId: veiculo.id,
          }),
        });
        setSuccessSlug(anuncio.slug);
      } else {
        const anuncio = await apiFetch<{ slug: string }>("/particular/anuncios", {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            marca,
            modelo,
            versao: versao || null,
            anoFabricacao: Number(anoFabricacao),
            anoModelo: Number(anoModelo),
            km: Number(km),
            cambio,
            combustivel,
            preco: Number(precoVenda),
            cidade,
            uf,
            descricao: `Anúncio particular em ${cidade}/${uf}. ${
              receberPropostasLojas ? "Aceita propostas de lojas (LGPD opt-in)." : ""
            }`.trim(),
          }),
        });
        setSuccessSlug(anuncio.slug);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao publicar anúncio.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[#F5622D] uppercase">
              Anúncio gratuito · Até 10 fotos
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Anunciar um veículo (particular)
            </h1>
          </div>
          {!auth && (
            <Link
              href="/entrar?tab=cadastro-particular"
              className="text-sm font-semibold text-[#F5622D] hover:underline"
            >
              Já tem conta? Entrar antes de publicar →
            </Link>
          )}
        </div>

        {/* Stepper */}
        <div className="mb-8 flex flex-wrap items-center gap-3 rounded-xl border border-[#C5CEDF] bg-white p-4">
          {STEPS.map((s, idx) => (
            <div key={s.num} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(s.num)}
                className="flex cursor-pointer items-center gap-2"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    step === s.num
                      ? "bg-[#F5622D] text-white"
                      : step > s.num
                      ? "bg-[#1FB784] text-white"
                      : "bg-[#E8ECF4] text-[#6B7A99]"
                  }`}
                >
                  {s.num}
                </span>
                <span
                  className={`text-sm font-semibold ${
                    step === s.num ? "text-[#061430]" : "text-[#6B7A99]"
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {idx < STEPS.length - 1 && <div className="hidden h-px w-10 bg-[#C5CEDF] sm:block" />}
            </div>
          ))}
        </div>

        {successSlug ? (
          <div className="rounded-xl border border-[#1FB784] bg-white p-8 text-center">
            <StatusBadge variant="disponivel">Publicado no Marketplace</StatusBadge>
            <h2 className="mt-4 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Seu anúncio já está no ar!
            </h2>
            <p className="mt-2 text-sm text-[#6B7A99]">
              Seu telefone real permanece oculto e protegido até que o interessado confirme o contato.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={`/veiculo/${successSlug}`}>
                <Button>Ver anúncio publicado</Button>
              </Link>
              <Link href="/meus-anuncios">
                <Button variant="secondary">Meus anúncios</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                    Passo 1 · Dados do veículo
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Marca" value={marca} onChange={(e) => setMarca(e.target.value)} />
                    <Field label="Modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} />
                    <Field label="Versão" value={versao} onChange={(e) => setVersao(e.target.value)} />
                    <Field label="Placa (opcional)" value={placa} onChange={(e) => setPlaca(e.target.value)} placeholder="ABC1D23" />
                    <Field label="Ano fabricação" type="number" value={anoFabricacao} onChange={(e) => setAnoFabricacao(e.target.value)} />
                    <Field label="Ano modelo" type="number" value={anoModelo} onChange={(e) => setAnoModelo(e.target.value)} />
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
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <Field label="Cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} />
                      </div>
                      <Field label="UF" maxLength={2} value={uf} onChange={(e) => setUf(e.target.value.toUpperCase())} />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                      Passo 2 · Adicione as fotos
                    </h2>
                    <p className="text-sm text-[#6B7A99]">
                      Até 10 fotos. A primeira será a capa do anúncio.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addPhotoSlot}
                    className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#F5622D] bg-[#FFF8F5] px-6 py-8 text-center hover:bg-[#FFE9E0]"
                  >
                    <span className="text-2xl font-bold text-[#F5622D]">+</span>
                    <span className="mt-1 text-sm font-semibold text-[#061430]">
                      Clique para adicionar foto ({fotos.length} de 10)
                    </span>
                    <span className="mt-1 text-xs text-[#6B7A99]">
                      JPG ou PNG · envio direto via URL pré-assinada
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const item = fotos[i];
                      return (
                        <div
                          key={i}
                          className={`relative flex h-24 items-center justify-center rounded-lg border ${
                            item
                              ? "border-[#C5CEDF] bg-[#E8ECF4]"
                              : "border-dashed border-[#C5CEDF] bg-[#F4F6FA]"
                          }`}
                        >
                          {i === 0 && item && (
                            <span className="absolute -top-2 left-2 rounded-full bg-[#F5622D] px-2 py-0.5 text-[10px] font-bold text-white">
                              Capa
                            </span>
                          )}
                          {item ? (
                            <div className="flex flex-col items-center gap-1 px-2 text-center">
                              <span className="text-[11px] font-semibold text-[#1B2A4A]">{item}</span>
                              <button
                                type="button"
                                onClick={() => removePhoto(i)}
                                className="cursor-pointer text-[11px] font-semibold text-[#E5484D]"
                              >
                                Remover
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-[#6B7A99]">Vazio</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                    Passo 3 · Preço e preferências
                  </h2>
                  <Field
                    label="Preço de venda (R$)"
                    type="number"
                    value={precoVenda}
                    onChange={(e) => setPrecoVenda(e.target.value)}
                  />
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#C5CEDF] bg-[#F4F6FA] p-4 text-sm text-[#1B2A4A]">
                    <input
                      type="checkbox"
                      checked={receberPropostasLojas}
                      onChange={(e) => setReceberPropostasLojas(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[#F5622D]"
                    />
                    <span>
                      <strong className="block text-[#061430]">
                        Quero receber propostas de lojas (opcional)
                      </strong>
                      Consentimento LGPD registrado com data e finalidade. Você pode desativar a qualquer momento.
                    </span>
                  </label>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                    Passo 4 · Revisar e publicar
                  </h2>
                  <div className="rounded-xl bg-[#F4F6FA] p-4 text-sm text-[#1B2A4A] space-y-2">
                    <p>
                      <strong>Veículo:</strong> {marca} {modelo} {versao} ({anoFabricacao}/{anoModelo})
                    </p>
                    <p>
                      <strong>Detalhes:</strong> {Number(km).toLocaleString("pt-BR")} km · {cambio} · {combustivel}
                    </p>
                    <p>
                      <strong>Localização:</strong> {cidade}/{uf}
                    </p>
                    <p>
                      <strong>Fotos selecionadas:</strong> {fotos.length} de 10
                    </p>
                    <p className="font-[family-name:var(--font-mono)] text-base font-bold text-[#F5622D]">
                      {formatBRL(Number(precoVenda))}
                    </p>
                  </div>
                  {error && (
                    <p className="rounded-lg bg-[#FEECEC] px-3 py-2 text-sm text-[#E5484D]">
                      {error}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-[#E8ECF4] pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                >
                  Voltar
                </Button>
                {step < 4 ? (
                  <Button type="button" onClick={() => setStep((s) => Math.min(4, s + 1))}>
                    Continuar
                  </Button>
                ) : (
                  <Button type="button" disabled={submitting} onClick={handlePublish}>
                    {submitting ? "Publicando..." : auth ? "Publicar anúncio grátis" : "Entrar e publicar"}
                  </Button>
                )}
              </div>
            </section>

            {/* Preview card */}
            <aside className="h-fit rounded-xl border border-[#C5CEDF] bg-white p-5">
              <p className="text-sm font-bold text-[#061430]">Pré-visualização</p>
              <div className="mt-3 flex h-36 items-center justify-center rounded-lg bg-[#E8ECF4] text-xs font-semibold text-[#6B7A99]">
                {fotos[0] ?? "Sem capa"}
              </div>
              <p className="mt-3 font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
                {marca} {modelo} {versao}
              </p>
              <p className="text-xs text-[#6B7A99]">
                {anoModelo} · {Number(km || 0).toLocaleString("pt-BR")} km · {cidade}/{uf}
              </p>
              <p className="mt-2 font-[family-name:var(--font-mono)] text-xl font-bold text-[#F5622D]">
                {formatBRL(Number(precoVenda || 0))}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Chip active>Particular</Chip>
                {receberPropostasLojas && <Chip>Aceita propostas de lojas</Chip>}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
