import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/ui";
import { formatBRL, type AnuncioPublico } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

async function getAnunciosLoja(slug: string): Promise<{ lojaNome: string; anuncios: AnuncioPublico[] }> {
  try {
    const [anunciosRes, lojasRes] = await Promise.all([
      fetch(`${API_URL}/public/anuncios?size=40`, { cache: "no-store" }),
      fetch(`${API_URL}/public/lojas`, { cache: "no-store" }),
    ]);
    const anunciosData = anunciosRes.ok
      ? ((await anunciosRes.json()) as AnuncioPublico[] | { content: AnuncioPublico[] })
      : [];
    const all = Array.isArray(anunciosData) ? anunciosData : anunciosData.content ?? [];
    const lojas = lojasRes.ok
      ? ((await lojasRes.json()) as { nomeFantasia: string; slug: string; cidade: string }[])
      : [];

    const matchedLoja = lojas.find((l) => l.slug.toLowerCase() === slug.toLowerCase());
    if (matchedLoja) {
      return {
        lojaNome: matchedLoja.nomeFantasia,
        anuncios: all.filter(
          (a) => a.origem === "LOJA" && a.cidade.toLowerCase() === matchedLoja.cidade.toLowerCase()
        ),
      };
    }

    if (slug === "zuvvi-verificada") return { lojaNome: "ZUVVI Verificada", anuncios: all };
    return {
      lojaNome: decodeURIComponent(slug).replaceAll("-", " "),
      anuncios: all.filter(
        (a) => `${a.cidade}-${a.uf}`.toLowerCase().includes(slug.toLowerCase()) || a.origem === "LOJA"
      ),
    };
  } catch {
    return { lojaNome: decodeURIComponent(slug).replaceAll("-", " "), anuncios: [] };
  }
}

export default async function LojaPerfilPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { lojaNome: nomeLoja, anuncios } = await getAnunciosLoja(slug);

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />

      <section className="bg-[#061430] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-10">
          <div>
            <div className="flex items-center gap-3">
              <StatusBadge variant="disponivel">CNPJ verificado</StatusBadge>
              <span className="text-xs text-[#B9C6DE]">Loja parceira ZUVVI</span>
            </div>
            <h1 className="mt-3 font-[family-name:var(--font-poppins)] text-3xl font-bold capitalize">
              {nomeLoja}
            </h1>
            <p className="mt-1 text-sm text-[#B9C6DE]">
              {anuncios.length} veículos ativos no Marketplace · Contato protegido com registro de lead
            </p>
          </div>
          <Link
            href="/busca"
            className="inline-flex min-h-11 items-center rounded-full border border-[#3A5588] px-5 text-sm font-semibold text-white hover:border-[#F5622D]"
          >
            Ver todo o marketplace
          </Link>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="mb-5 font-[family-name:var(--font-poppins)] text-xl font-bold text-[#061430]">
          Estoque publicado da loja
        </h2>
        {anuncios.length === 0 ? (
          <div className="rounded-xl border border-[#C5CEDF] bg-white p-10 text-center">
            <p className="font-semibold text-[#061430]">Nenhum anúncio ativo encontrado para esta loja.</p>
            <Link href="/busca" className="mt-3 inline-block text-sm font-semibold text-[#F5622D]">
              Explorar outros veículos →
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {anuncios.map((item) => (
              <Link
                key={item.id}
                href={`/veiculo/${item.slug}`}
                className="group overflow-hidden rounded-xl border border-[#C5CEDF] bg-white p-3 transition hover:border-[#F5622D]"
              >
                <div className="h-36 overflow-hidden rounded-lg bg-[#061430]">
                  <img
                    src={item.capaUrl ?? "/vehicles/seda.svg"}
                    alt={item.titulo}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-3 space-y-1 px-1">
                  <p className="line-clamp-1 font-[family-name:var(--font-poppins)] text-sm font-bold text-[#061430] group-hover:text-[#F5622D]">
                    {item.titulo}
                  </p>
                  <p className="text-xs text-[#6B7A99]">
                    {item.anoModelo} · {item.km.toLocaleString("pt-BR")} km · {item.cidade}/{item.uf}
                  </p>
                  <p className="pt-1 font-[family-name:var(--font-mono)] text-base font-bold text-[#F5622D]">
                    {formatBRL(item.preco)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
