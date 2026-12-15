import Link from "next/link";
import { Navbar } from "@/components/Navbar";

const HIGHLIGHTS = [
  {
    slug: "toyota-corolla-xei-2021-sao-paulo",
    title: "Toyota Corolla XEi 2.0 2021",
    meta: "48.000 km • Automático • São Paulo",
    price: "R$ 89.900",
    status: "Disponível",
  },
  {
    slug: "honda-civic-touring-2020-campinas",
    title: "Honda Civic Touring 2020",
    meta: "61.000 km • Automático • Campinas",
    price: "R$ 112.500",
    status: "Disponível",
  },
  {
    slug: "vw-t-cross-200-tsi-2022-santos",
    title: "VW T-Cross 200 TSI 2022",
    meta: "32.000 km • Automático • Santos",
    price: "R$ 118.000",
    status: "Reservado",
  },
];

export default function HomePage() {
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
              name="q"
              placeholder="Marca, modelo ou versão"
              aria-label="Marca, modelo ou versão"
              className="h-12 rounded-lg border border-[#C5CEDF] px-4 text-base"
            />
            <input
              type="text"
              name="cidade"
              placeholder="Cidade ou UF (ex.: São Paulo, SP)"
              aria-label="Cidade ou UF"
              className="h-12 rounded-lg border border-[#C5CEDF] px-4 text-base"
            />
            <button
              type="submit"
              className="h-12 rounded-full bg-[#F5622D] px-8 font-semibold text-white hover:opacity-95"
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

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <article
              key={item.slug}
              className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white"
            >
              <div className="flex h-44 items-center justify-center bg-[#E8ECF4] text-sm font-semibold text-[#6B7A99]">
                Foto do veículo
              </div>
              <div className="space-y-2 p-5">
                <h3 className="text-lg font-semibold text-[#1B2A4A]">{item.title}</h3>
                <p className="text-sm text-[#6B7A99]">{item.meta}</p>
                <p className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F5622D]">
                  {item.price}
                </p>
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-bold text-white ${
                    item.status === "Disponível" ? "bg-[#1FB784]" : "bg-[#F2B230]"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
