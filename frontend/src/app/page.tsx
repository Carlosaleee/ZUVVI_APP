import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/ui";
import { API_URL, type AnuncioPublico, formatBRL } from "@/lib/api";

export const dynamic = "force-dynamic";

async function loadDestaques(): Promise<AnuncioPublico[]> {
  try {
    const res = await fetch(`${API_URL}/public/anuncios`, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as AnuncioPublico[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const anuncios = (await loadDestaques()).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />

      <section className="bg-[#061430] py-16 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <p className="font-[family-name:var(--font-poppins)] text-sm font-bold tracking-[2px] text-[#F5622D] uppercase">
            Marketplace Automotivo
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-poppins)] text-4xl font-bold md:text-5xl">
            Seu próximo carro começa aqui.
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-[#8FA3C4]">
            Compare ofertas de lojas verificadas e particulares perto de você, sem pagar nada.
          </p>

          <form
            action="/busca"
            className="mt-8 grid gap-4 rounded-2xl bg-white p-4 text-[#1B2A4A] md:grid-cols-[1fr_1fr_auto]"
          >
            <input
              type="text"
              name="query"
              placeholder="Marca, modelo ou versão"
              aria-label="Marca, modelo ou versão"
              className="h-12 rounded-lg border-[1.5px] border-[#C5CEDF] px-4 text-base"
            />
            <input
              type="text"
              name="cidade"
              placeholder="Cidade ou UF (ex.: São Paulo, SP)"
              aria-label="Cidade ou UF"
              className="h-12 rounded-lg border-[1.5px] border-[#C5CEDF] px-4 text-base"
            />
            <button
              type="submit"
              className="h-12 cursor-pointer rounded-full bg-[#F5622D] px-8 font-semibold text-white hover:opacity-95"
            >
              Buscar veículos
            </button>
          </form>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#1B2A4A]">
            Destaques perto de você
          </h2>
          <Link href="/busca" className="font-semibold text-[#F5622D] hover:underline">
            Ver todos
          </Link>
        </div>

        {anuncios.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#C5CEDF] bg-white p-8 text-center">
            <p className="text-lg font-semibold text-[#1B2A4A]">
              Nenhum anúncio publicado no momento.
            </p>
            <p className="mt-1 text-sm text-[#6B7A99]">
              Cadastre uma loja ou publique um veículo no CRM para vê-lo aqui automaticamente.
            </p>
            <Link
              href="/entrar?tab=cadastro-loja"
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-[#F5622D] px-6 font-semibold text-white"
            >
              Cadastrar loja grátis
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {anuncios.map((item) => (
              <Link
                key={item.id}
                href={`/veiculo/${item.slug}`}
                className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white transition hover:border-[#F5622D]"
              >
                <div className="h-44 overflow-hidden bg-[#061430]">
                  <img
                    src={item.capaUrl ?? "/vehicles/seda.svg"}
                    alt={item.titulo}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-5">
                  <h3 className="text-lg font-semibold text-[#1B2A4A]">{item.titulo}</h3>
                  <p className="text-sm text-[#6B7A99]">
                    {item.km.toLocaleString("pt-BR")} km • {item.cambio} • {item.cidade}, {item.uf}
                  </p>
                  <p className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F5622D]">
                    {formatBRL(item.preco)}
                  </p>
                  <StatusBadge status="Disponível" label="Disponível" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
