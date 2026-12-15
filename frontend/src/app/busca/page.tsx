"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Chip, Field, StatusBadge } from "@/components/ui";
import { apiFetch, type AnuncioPublico, formatBRL } from "@/lib/api";

function BuscaContent() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [cidade, setCidade] = useState(params.get("cidade") ?? "");
  const [marca, setMarca] = useState<string>("Todas");
  const [faixaPreco, setFaixaPreco] = useState<string>("Todas");
  const [anuncios, setAnuncios] = useState<AnuncioPublico[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AnuncioPublico[]>("/public/anuncios")
      .then(setAnuncios)
      .catch(() => setAnuncios([]))
      .finally(() => setLoading(false));
  }, []);

  const marcas = useMemo(() => {
    const set = new Set(anuncios.map((a) => a.marca));
    return ["Todas", ...Array.from(set)];
  }, [anuncios]);

  const filtrados = useMemo(() => {
    return anuncios.filter((a) => {
      if (query && !a.titulo.toLowerCase().includes(query.toLowerCase())) return false;
      if (cidade && !`${a.cidade} ${a.uf}`.toLowerCase().includes(cidade.toLowerCase())) {
        return false;
      }
      if (marca !== "Todas" && a.marca !== marca) return false;
      if (faixaPreco === "Até R$ 80 mil" && a.preco > 80000) return false;
      if (faixaPreco === "R$ 80–120 mil" && (a.preco < 80000 || a.preco > 120000)) return false;
      if (faixaPreco === "Acima de R$ 120 mil" && a.preco <= 120000) return false;
      return true;
    });
  }, [anuncios, query, cidade, marca, faixaPreco]);

  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[300px_1fr]">
      <aside className="h-fit space-y-5 rounded-xl border border-[#C5CEDF] bg-white p-6">
        <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-[#1B2A4A]">
          Filtros
        </h2>

        <Field
          label="Modelo ou versão"
          placeholder="Ex.: Corolla, Civic..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <Field
          label="Cidade ou UF"
          placeholder="Ex.: São Paulo"
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
        />

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#6B7A99]">Marca</p>
          <div className="flex flex-wrap gap-2">
            {marcas.map((m) => (
              <Chip key={m} active={marca === m} onClick={() => setMarca(m)}>
                {m}
              </Chip>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#6B7A99]">Faixa de preço</p>
          <div className="flex flex-wrap gap-2">
            {["Todas", "Até R$ 80 mil", "R$ 80–120 mil", "Acima de R$ 120 mil"].map((f) => (
              <Chip key={f} active={faixaPreco === f} onClick={() => setFaixaPreco(f)}>
                {f}
              </Chip>
            ))}
          </div>
        </div>
      </aside>

      <section className="space-y-4">
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#1B2A4A]">
          {loading ? "Buscando veículos..." : `${filtrados.length} veículos encontrados`}
        </h1>

        {!loading && filtrados.length === 0 ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-8 text-center text-[#6B7A99]">
            Nenhum veículo corresponde aos filtros selecionados.
          </div>
        ) : (
          filtrados.map((item) => (
            <Link
              key={item.id}
              href={`/veiculo/${item.slug}`}
              className="flex flex-col items-stretch overflow-hidden rounded-xl border border-[#C5CEDF] bg-white transition hover:border-[#F5622D] sm:flex-row sm:items-center"
            >
              <div className="flex h-36 w-full shrink-0 items-center justify-center bg-[#E8ECF4] text-sm font-semibold text-[#6B7A99] sm:w-52">
                Foto
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-semibold text-[#1B2A4A]">{item.titulo}</h2>
                  <p className="text-sm text-[#6B7A99]">
                    {item.km.toLocaleString("pt-BR")} km • {item.cambio} • {item.combustivel} •{" "}
                    {item.cidade}, {item.uf}
                  </p>
                  <StatusBadge status="Disponível" label="Disponível" />
                </div>
                <p className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F5622D]">
                  {formatBRL(item.preco)}
                </p>
              </div>
            </Link>
          ))
        )}
      </section>
    </main>
  );
}

export default function BuscaPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <Suspense fallback={<div className="p-8 text-center text-[#6B7A99]">Carregando...</div>}>
        <BuscaContent />
      </Suspense>
    </div>
  );
}
