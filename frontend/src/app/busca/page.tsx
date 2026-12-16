"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Button, StatusBadge } from "@/components/ui";
import { apiFetch, formatBRL, type AnuncioPublico } from "@/lib/api";

function BuscaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("query") ?? "");
  const [cidade, setCidade] = useState(searchParams.get("cidade") ?? "");
  const [precoMax, setPrecoMax] = useState(searchParams.get("precoMax") ?? "");
  const [anoMin, setAnoMin] = useState(searchParams.get("anoMin") ?? "");
  const [kmMax, setKmMax] = useState(searchParams.get("kmMax") ?? "");
  const [cambio, setCambio] = useState(searchParams.get("cambio") ?? "");
  const [combustivel, setCombustivel] = useState(searchParams.get("combustivel") ?? "");
  const [apenasLojas, setApenasLojas] = useState(searchParams.get("origem") === "LOJA");
  const [apenasParticulares, setApenasParticulares] = useState(searchParams.get("origem") === "PARTICULAR");
  const [modo, setModo] = useState<"lista" | "mapa">("lista");

  useEffect(() => {
    setQuery(searchParams.get("query") ?? "");
    setCidade(searchParams.get("cidade") ?? "");
    setPrecoMax(searchParams.get("precoMax") ?? "");
    setApenasLojas(searchParams.get("origem") === "LOJA");
    setApenasParticulares(searchParams.get("origem") === "PARTICULAR");
  }, [searchParams]);

  const [items, setItems] = useState<AnuncioPublico[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAnuncios = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (query) qs.set("query", query);
      if (cidade) qs.set("cidade", cidade);
      if (precoMax) qs.set("precoMax", precoMax);
      qs.set("size", "40");
      const data = await apiFetch<AnuncioPublico[] | { content: AnuncioPublico[] }>(
        `/public/anuncios?${qs.toString()}`
      );
      let list = Array.isArray(data) ? data : data.content ?? [];

      if (query.trim()) {
        const q = query.trim().toLowerCase();
        list = list.filter(
          (i) =>
            i.titulo.toLowerCase().includes(q) ||
            i.marca.toLowerCase().includes(q) ||
            i.modelo.toLowerCase().includes(q)
        );
      }
      if (cidade.trim()) {
        const c = cidade.trim().toLowerCase();
        list = list.filter((i) => i.cidade.toLowerCase().includes(c));
      }
      if (precoMax) list = list.filter((i) => i.preco <= Number(precoMax));
      if (anoMin) list = list.filter((i) => i.anoModelo >= Number(anoMin));
      if (kmMax) list = list.filter((i) => i.km <= Number(kmMax));
      if (cambio) list = list.filter((i) => i.cambio.toLowerCase().includes(cambio.toLowerCase()));
      if (combustivel) list = list.filter((i) => i.combustivel.toLowerCase().includes(combustivel.toLowerCase()));
      if (apenasLojas && !apenasParticulares) list = list.filter((i) => i.origem === "LOJA");
      if (apenasParticulares && !apenasLojas) list = list.filter((i) => i.origem !== "LOJA");

      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [query, cidade, precoMax, anoMin, kmMax, cambio, combustivel, apenasLojas, apenasParticulares]);

  useEffect(() => {
    loadAnuncios();
  }, [loadAnuncios]);

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (query) qs.set("query", query);
    if (cidade) qs.set("cidade", cidade);
    if (precoMax) qs.set("precoMax", precoMax);
    router.replace(`/busca?${qs.toString()}`);
    loadAnuncios();
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Top search bar */}
      <form
        onSubmit={applyFilters}
        className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#C5CEDF] bg-white px-4 py-3"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar marca, modelo ou versão..."
          className="min-w-[220px] flex-1 text-sm font-medium text-[#1B2A4A] focus:outline-none"
        />
        <input
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
          placeholder="Cidade (ex.: Registro)"
          className="w-44 rounded-lg border border-[#E8ECF4] px-3 py-2 text-sm text-[#1B2A4A]"
        />
        <Button type="submit" size="sm">
          Buscar
        </Button>
      </form>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Left filter sidebar matching Wireframe 08 */}
        <aside className="h-fit rounded-xl border border-[#C5CEDF] bg-white p-5">
          <form onSubmit={applyFilters} className="space-y-4">
            <h2 className="font-[family-name:var(--font-poppins)] text-base font-bold text-[#061430]">
              Filtros
            </h2>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#6B7A99]">Preço máximo</span>
              <select
                value={precoMax}
                onChange={(e) => setPrecoMax(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
              >
                <option value="">Qualquer valor</option>
                <option value="50000">Até R$ 50 mil</option>
                <option value="80000">Até R$ 80 mil</option>
                <option value="120000">Até R$ 120 mil</option>
                <option value="200000">Até R$ 200 mil</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#6B7A99]">Ano mínimo</span>
              <input
                type="number"
                value={anoMin}
                onChange={(e) => setAnoMin(e.target.value)}
                placeholder="Ex.: 2018"
                className="min-h-10 w-full rounded-lg border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#6B7A99]">Quilometragem máxima</span>
              <input
                type="number"
                value={kmMax}
                onChange={(e) => setKmMax(e.target.value)}
                placeholder="Ex.: 90000"
                className="min-h-10 w-full rounded-lg border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#6B7A99]">Câmbio</span>
              <select
                value={cambio}
                onChange={(e) => setCambio(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
              >
                <option value="">Todos</option>
                <option value="Automático">Automático</option>
                <option value="Manual">Manual</option>
                <option value="CVT">CVT</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#6B7A99]">Combustível</span>
              <select
                value={combustivel}
                onChange={(e) => setCombustivel(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-[#C5CEDF] px-3 text-sm text-[#1B2A4A]"
              >
                <option value="">Todos</option>
                <option value="Flex">Flex</option>
                <option value="Gasolina">Gasolina</option>
                <option value="Diesel">Diesel</option>
                <option value="Elétrico">Elétrico</option>
                <option value="Híbrido">Híbrido</option>
              </select>
            </label>

            <div className="space-y-2 pt-1">
              <span className="block text-xs font-semibold text-[#6B7A99]">Vendedor</span>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#1B2A4A]">
                <input
                  type="checkbox"
                  checked={apenasLojas}
                  onChange={(e) => setApenasLojas(e.target.checked)}
                  className="h-4 w-4 accent-[#F5622D]"
                />
                Lojas
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#1B2A4A]">
                <input
                  type="checkbox"
                  checked={apenasParticulares}
                  onChange={(e) => setApenasParticulares(e.target.checked)}
                  className="h-4 w-4 accent-[#F5622D]"
                />
                Particulares
              </label>
            </div>

            <Button type="submit" className="w-full">
              Aplicar
            </Button>
          </form>
        </aside>

        {/* Results */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
              {loading ? "Buscando veículos..." : `${items.length} veículos encontrados`}
            </h1>
            <div className="inline-flex rounded-full border border-[#C5CEDF] bg-white p-1">
              <button
                type="button"
                onClick={() => setModo("lista")}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold ${
                  modo === "lista" ? "bg-[#061430] text-white" : "text-[#6B7A99]"
                }`}
              >
                Lista
              </button>
              <button
                type="button"
                onClick={() => setModo("mapa")}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold ${
                  modo === "mapa" ? "bg-[#061430] text-white" : "text-[#6B7A99]"
                }`}
              >
                Mapa
              </button>
            </div>
          </div>

          {modo === "mapa" && (
            <div className="rounded-xl border border-[#C5CEDF] bg-[#E8ECF4] p-6">
              <p className="font-[family-name:var(--font-poppins)] text-sm font-bold text-[#061430]">
                Visualização por região (busca por raio)
              </p>
              <p className="mt-1 text-xs text-[#6B7A99]">
                Pins agrupados por cidade para os veículos encontrados:
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/veiculo/${item.slug}`}
                    className="rounded-full border border-[#F5622D] bg-white px-4 py-2 text-xs font-bold text-[#061430] shadow-xs hover:bg-[#FFE9E0]"
                  >
                    📍 {item.cidade}/{item.uf} · {item.marca} {item.modelo} ({formatBRL(item.preco)})
                  </Link>
                ))}
              </div>
            </div>
          )}

          {!loading && items.length === 0 ? (
            <div className="rounded-xl border border-[#C5CEDF] bg-white p-10 text-center">
              <p className="font-semibold text-[#061430]">Nenhum veículo encontrado com esses filtros.</p>
              <p className="mt-1 text-sm text-[#6B7A99]">
                Tente limpar o filtro de cidade ou ampliar a faixa de preço.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#C5CEDF] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-lg bg-[#061430] sm:w-48">
                      <img
                        src={item.capaUrl ?? "/vehicles/seda.svg"}
                        alt={item.titulo}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                        {item.titulo}
                      </h2>
                      <p className="text-sm text-[#6B7A99]">
                        {item.anoModelo} · {item.km.toLocaleString("pt-BR")} km · {item.cambio} ·{" "}
                        {item.combustivel} · {item.cidade}/{item.uf}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <span className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#F5622D]">
                          {formatBRL(item.preco)}
                        </span>
                        <StatusBadge variant={item.origem === "LOJA" ? "disponivel" : "vendido"}>
                          {item.origem === "LOJA" ? "Loja verificada" : "Particular"}
                        </StatusBadge>
                      </div>
                    </div>
                  </div>
                  <Link href={`/veiculo/${item.slug}`} className="shrink-0">
                    <Button variant="secondary">Ver detalhes</Button>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function BuscaPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-10 text-sm text-[#6B7A99]">Carregando busca...</div>}>
        <BuscaContent />
      </Suspense>
    </div>
  );
}
