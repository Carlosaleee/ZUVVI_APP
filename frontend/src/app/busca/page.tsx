import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Buscar Veículos",
  description: "Resultados de busca de veículos seminovos e usados na ZUVVI.",
};

export default function BuscaPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
          Resultados de busca
        </h1>
        <p className="mt-2 text-[#6B7A99]">
          Filtros por marca, modelo, ano, preço, localização (SPATIAL SRID 4326) e busca textual.
        </p>
      </main>
    </div>
  );
}
