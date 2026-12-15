"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  const router = useRouter();
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const qs = searchTerm.trim() ? `?query=${encodeURIComponent(searchTerm.trim())}` : "";
    router.push(`/busca${qs}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#22406F] bg-[#061430] text-white shadow-sm">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Mobile toggle + Logo + Links */}
        <div className="flex items-center gap-4 lg:gap-7">
          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile-zuvvi"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#22406F] bg-[#0B1F44] text-lg text-white hover:border-[#F5622D] md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <Link
            href="/"
            aria-label="ZUVVI - Ir para a página inicial"
            className="flex shrink-0 items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold tracking-tight text-white"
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
                      ? "bg-[#112B57] text-[#F5622D]"
                      : "text-[#E8ECF4] hover:bg-[#0B1F44] hover:text-[#F5622D]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Search bar with orange button */}
        <form
          onSubmit={handleSearch}
          role="search"
          aria-label="Pesquisar veículos no marketplace"
          className="hidden flex-1 max-w-sm items-center rounded-full border border-[#22406F] bg-[#0B1F44] p-1 xl:flex"
        >
          <label htmlFor="navbar-search-input" className="sr-only">
            Pesquisar marca, modelo ou cidade
          </label>
          <input
            id="navbar-search-input"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar carro, marca ou cidade..."
            className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-[#8FA3C4] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Pesquisar veículos"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#F5622D] px-4 text-xs font-bold text-white transition hover:opacity-95"
          >
            <span aria-hidden="true">🔍</span>
            <span>Buscar</span>
          </button>
        </form>

        {/* Right: Theme toggle + Auth + CTA */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {auth ? (
            <Link
              href={painelHref}
              className="hidden min-h-11 items-center justify-center rounded-full border border-[#3A5588] bg-[#0B1F44] px-4 text-sm font-semibold text-white hover:border-[#F5622D] sm:inline-flex"
            >
              Meu painel
            </Link>
          ) : (
            <Link
              href="/entrar"
              className="hidden min-h-11 items-center justify-center rounded-full border border-[#3A5588] bg-[#0B1F44] px-4 text-sm font-semibold text-white hover:border-[#F5622D] sm:inline-flex"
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
          className="border-t border-[#22406F] bg-[#0B1F44] px-4 py-4 md:hidden"
        >
          <form
            onSubmit={(e) => {
              handleSearch(e);
              setMenuOpen(false);
            }}
            role="search"
            className="mb-4 flex items-center gap-2 rounded-full border border-[#22406F] bg-[#061430] p-1"
          >
            <label htmlFor="mobile-search-input" className="sr-only">
              Pesquisar veículos
            </label>
            <input
              id="mobile-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar marca ou modelo..."
              className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-[#8FA3C4] focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 cursor-pointer rounded-full bg-[#F5622D] px-4 text-xs font-bold text-white"
            >
              Buscar
            </button>
          </form>

          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#E8ECF4] hover:bg-[#112B57] hover:text-[#F5622D]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/meus-anuncios"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#E8ECF4] hover:bg-[#112B57]"
            >
              Meus anúncios
            </Link>
            <Link
              href={auth ? painelHref : "/entrar"}
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex min-h-11 items-center rounded-lg bg-[#112B57] px-3 text-sm font-bold text-[#F5622D]"
            >
              {auth ? "Acessar meu painel" : "Entrar / Cadastrar"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
