import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/ui";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

interface LojaPublica {
  id: number;
  nomeFantasia: string;
  slug: string;
  cidade: string;
  uf: string;
  cnpjVerificado: boolean;
  anunciosAtivos: number;
}

async function getLojas(): Promise<LojaPublica[]> {
  try {
    const res = await fetch(`${API_URL}/public/lojas`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as LojaPublica[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function LojasPage() {
  const lojas = await getLojas();

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />

      <section className="bg-[#061430] py-12 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <p className="font-[family-name:var(--font-poppins)] text-xs font-bold tracking-[2px] text-[#F5622D] uppercase">
            Concessionárias e Multimarcas
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-poppins)] text-3xl font-bold md:text-4xl">
            Lojas verificadas na ZUVVI
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B9C6DE]">
            Explore o estoque de lojistas com CNPJ cadastrado e atendimento protegido.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {lojas.length === 0 ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-10 text-center">
            <p className="font-semibold text-[#061430]">Nenhuma loja encontrada no momento.</p>
            <Link href="/busca" className="mt-3 inline-block text-sm font-semibold text-[#F5622D]">
              Ver todos os veículos →
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lojas.map((loja) => (
              <Link
                key={loja.id}
                href={`/loja/${loja.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#C5CEDF] bg-white p-6 transition hover:border-[#F5622D]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge variant="disponivel">
                      {loja.cnpjVerificado ? "CNPJ verificado" : "Loja parceira"}
                    </StatusBadge>
                    <span className="text-xs font-semibold text-[#6B7A99]">
                      {loja.cidade}/{loja.uf}
                    </span>
                  </div>
                  <h2 className="mt-4 font-[family-name:var(--font-poppins)] text-xl font-bold text-[#061430] group-hover:text-[#F5622D]">
                    {loja.nomeFantasia}
                  </h2>
                  <p className="mt-1 text-sm text-[#6B7A99]">
                    {loja.anunciosAtivos} veículo(s) ativo(s) no marketplace
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center text-sm font-semibold text-[#F5622D]">
                  Ver estoque da loja →
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
