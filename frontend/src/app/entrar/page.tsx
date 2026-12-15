import Link from "next/link";

export default function EntrarPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#061430] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8">
        <Link
          href="/"
          className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#F5622D]"
        >
          ZUVVI
        </Link>
        <h1 className="mt-2 text-lg font-semibold text-[#1B2A4A]">
          Acesse o CRM ou Portal do Representante
        </h1>
        <form className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-[#6B7A99]">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              placeholder="loja@zuvvi.com.br"
              className="mt-1 h-12 w-full rounded-lg border border-[#C5CEDF] px-4"
            />
          </div>
          <div>
            <label htmlFor="senha" className="block text-sm font-semibold text-[#6B7A99]">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              placeholder="••••••••"
              className="mt-1 h-12 w-full rounded-lg border border-[#C5CEDF] px-4"
            />
          </div>
          <Link
            href="/crm"
            className="flex h-12 w-full items-center justify-center rounded-full bg-[#F5622D] font-semibold text-white"
          >
            Entrar no CRM
          </Link>
          <Link
            href="/representante"
            className="flex h-11 w-full items-center justify-center font-semibold text-[#F5622D] hover:underline"
          >
            Sou representante — acessar portal
          </Link>
        </form>
      </div>
    </div>
  );
}
