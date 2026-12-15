import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Footer() {
  return (
    <footer
      aria-label="Rodapé institucional ZUVVI"
      className="border-t-2 border-[#F5622D] bg-[#061430] text-[#E8ECF4]"
    >
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Coluna 1: Marca */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold text-white"
            >
              <span className="inline-block h-5 w-5 -skew-x-12 rounded-sm bg-[#F5622D]" />
              <span>ZUVVI</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#B9C6DE]">
              Seu próximo carro começa aqui. Marketplace automotivo gratuito integrado a um CRM
              completo para lojas e rede comercial.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <ThemeToggle />
              <span className="rounded-full border border-[#22406F] bg-[#0B1F44] px-3 py-1.5 text-[11px] font-semibold text-[#1FB784]">
                LGPD · Contato protegido
              </span>
            </div>
          </div>

          {/* Coluna 2: Marketplace */}
          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-sm font-bold tracking-wider text-[#F5622D] uppercase">
              Marketplace
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B9C6DE]">
              <li>
                <Link href="/busca" className="hover:text-white hover:underline">
                  Comprar veículos
                </Link>
              </li>
              <li>
                <Link href="/anunciar" className="hover:text-white hover:underline">
                  Anunciar grátis (Particular)
                </Link>
              </li>
              <li>
                <Link href="/busca?origem=LOJA" className="hover:text-white hover:underline">
                  Lojas verificadas
                </Link>
              </li>
              <li>
                <Link href="/meus-anuncios" className="hover:text-white hover:underline">
                  Meus anúncios e interessados
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 3: CRM & Negócios */}
          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-sm font-bold tracking-wider text-[#F5622D] uppercase">
              Para Lojas & Parceiros
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B9C6DE]">
              <li>
                <Link href="/crm" className="hover:text-white hover:underline">
                  Dashboard do CRM
                </Link>
              </li>
              <li>
                <Link href="/crm/estoque" className="hover:text-white hover:underline">
                  Gestão de estoque e FIPE
                </Link>
              </li>
              <li>
                <Link href="/crm/funil" className="hover:text-white hover:underline">
                  Funil de vendas (Kanban)
                </Link>
              </li>
              <li>
                <Link href="/crm/plano" className="hover:text-white hover:underline">
                  Planos e assinatura
                </Link>
              </li>
              <li>
                <Link href="/representante" className="hover:text-white hover:underline">
                  Portal do Representante
                </Link>
              </li>
            </ul>
          </div>

          {/* Coluna 4: Acesso & Suporte */}
          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-sm font-bold tracking-wider text-[#F5622D] uppercase">
              Acesso & Governança
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B9C6DE]">
              <li>
                <Link href="/entrar" className="hover:text-white hover:underline">
                  Entrar / Criar conta
                </Link>
              </li>
              <li>
                <Link href="/entrar?tab=cadastro-loja" className="hover:text-white hover:underline">
                  Cadastrar loja (20 anúncios grátis)
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white hover:underline">
                  Painel Admin & Moderação
                </Link>
              </li>
              <li>
                <Link href="/busca?precoMax=50000" className="hover:text-white hover:underline">
                  Ofertas até R$ 50 mil
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#22406F] pt-6 text-xs text-[#8FA3C4] sm:flex-row">
          <p>© {new Date().getFullYear()} ZUVVI · Ecossistema Automotivo. Todos os direitos reservados.</p>
          <p>Acessibilidade WCAG 2.1 AA · Navegação por teclado e alto contraste</p>
        </div>
      </div>
    </footer>
  );
}
