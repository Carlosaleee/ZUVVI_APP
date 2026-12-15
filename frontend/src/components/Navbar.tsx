"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getStoredAuth, type AuthResponse } from "@/lib/api";

const NAV_LINKS = [
  { href: "/busca", label: "Comprar" },
  { href: "/anunciar", label: "Vender" },
  { href: "/busca?origem=LOJA", label: "Lojas" },
  { href: "/crm", label: "CRM" },
  { href: "/representante", label: "Representantes" },
];

export function Navbar() {
  const pathname = usePathname();
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setAuth(getStoredAuth());
  }, []);

  const painelHref =
    auth?.usuario?.tipo === "REPRESENTANTE"
      ? "/representante"
      : auth?.usuario?.tipo === "ADMIN_ZUVVI"
      ? "/admin"
      : auth?.usuario?.lojaId
      ? "/crm"
      : "/meus-anuncios";

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#F5622D] bg-white text-[#1B2A4A] shadow-xs dark:bg-[#061430] dark:text-white">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Mobile toggle + Logo + Links */}
        <div className="flex items-center gap-4 lg:gap-7">
          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile-zuvvi"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#C5CEDF] bg-[#F4F6FA] text-lg text-[#061430] hover:border-[#F5622D] md:hidden dark:border-[#22406F] dark:bg-[#0B1F44] dark:text-white"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <Link
            href="/"
            aria-label="ZUVVI - Ir para a página inicial"
            className="flex shrink-0 items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold tracking-tight text-[#061430] dark:text-white"
          >
            <span className="inline-block h-5 w-5 -skew-x-12 rounded-sm bg-[#F5622D]" />
            <span>ZUVVI</span>
          </Link>

          <nav aria-label="Navegação principal" className="hidden items-center gap-1 lg:gap-2 md:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/crm"
                  ? pathname.startsWith("/crm")
                  : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#FFE9E0] text-[#F5622D] dark:bg-[#112B57]"
                      : "text-[#1B2A4A] hover:bg-[#F4F6FA] hover:text-[#F5622D] dark:text-[#E8ECF4] dark:hover:bg-[#0B1F44]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Theme toggle + Auth + CTA */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {auth ? (
            <Link
              href={painelHref}
              className="hidden min-h-11 items-center justify-center rounded-full border-[1.5px] border-[#C5CEDF] bg-white px-5 text-sm font-semibold text-[#1B2A4A] hover:border-[#F5622D] sm:inline-flex dark:border-[#3A5588] dark:bg-[#0B1F44] dark:text-white"
            >
              Meu painel
            </Link>
          ) : (
            <Link
              href="/entrar"
              className="hidden min-h-11 items-center justify-center rounded-full border-[1.5px] border-[#C5CEDF] bg-white px-5 text-sm font-semibold text-[#1B2A4A] hover:border-[#F5622D] sm:inline-flex dark:border-[#3A5588] dark:bg-[#0B1F44] dark:text-white"
            >
              Entrar
            </Link>
          )}

          <Link
            href="/anunciar"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#F5622D] px-5 text-sm font-bold text-white shadow-xs transition hover:opacity-95"
          >
            Anunciar grátis
          </Link>
        </div>
      </div>

      {/* Mobile accessible drawer */}
      {menuOpen && (
        <div
          id="menu-mobile-zuvvi"
          className="border-t border-[#E8ECF4] bg-white px-4 py-4 md:hidden dark:border-[#22406F] dark:bg-[#0B1F44]"
        >
          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#1B2A4A] hover:bg-[#F4F6FA] hover:text-[#F5622D] dark:text-[#E8ECF4] dark:hover:bg-[#112B57]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/meus-anuncios"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#1B2A4A] hover:bg-[#F4F6FA] dark:text-[#E8ECF4] dark:hover:bg-[#112B57]"
            >
              Meus anúncios
            </Link>
            <Link
              href={auth ? painelHref : "/entrar"}
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex min-h-11 items-center rounded-lg bg-[#FFE9E0] px-3 text-sm font-bold text-[#F5622D] dark:bg-[#112B57]"
            >
              {auth ? "Acessar meu painel" : "Entrar / Cadastrar"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
