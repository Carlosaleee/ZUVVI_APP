import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-[#C5CEDF] bg-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F5622D]"
          >
            ZUVVI
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
            <Link href="/busca" className="font-semibold text-[#1B2A4A] hover:text-[#F5622D]">
              Comprar
            </Link>
            <Link href="/entrar" className="font-semibold text-[#1B2A4A] hover:text-[#F5622D]">
              Vender
            </Link>
            <Link href="/crm" className="font-semibold text-[#1B2A4A] hover:text-[#F5622D]">
              CRM Lojista
            </Link>
            <Link href="/representante" className="font-semibold text-[#1B2A4A] hover:text-[#F5622D]">
              Representantes
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/entrar"
            className="inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] border-[#C5CEDF] bg-white px-6 text-sm font-semibold text-[#1B2A4A] hover:border-[#F5622D]"
          >
            Entrar
          </Link>
          <Link
            href="/entrar?tab=cadastro-loja"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#F5622D] px-6 text-sm font-semibold text-white hover:opacity-95"
          >
            Anunciar grátis
          </Link>
        </div>
      </div>
    </header>
  );
}
