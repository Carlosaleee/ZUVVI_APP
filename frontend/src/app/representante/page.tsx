import { Navbar } from "@/components/Navbar";

export default function RepresentantePage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
          Portal do Representante
        </h1>
        <p className="mt-2 text-[#6B7A99]">
          Carteira de lojas, regras de comissão (50% 1ª parcela + 10% 2ª–12ª) e extrato auditável.
        </p>
      </main>
    </div>
  );
}
