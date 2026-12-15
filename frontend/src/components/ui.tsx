import React from "react";

type ButtonVariant =
  | "principal"
  | "secundario"
  | "escuro"
  | "link"
  | "primary"
  | "secondary"
  | "dark";

export function Button({
  variant = "principal",
  size = "md",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md";
}) {
  const sizeClass =
    size === "sm" ? "min-h-10 px-4 text-sm" : "min-h-12 px-6 text-[16px]";
  const base = `inline-flex items-center justify-center gap-2 font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass}`;
  const variants: Record<ButtonVariant, string> = {
    principal: "rounded-full bg-[#F5622D] text-white hover:opacity-95",
    primary: "rounded-full bg-[#F5622D] text-white hover:opacity-95",
    secundario:
      "rounded-full border-[1.5px] border-[#C5CEDF] bg-white text-[#1B2A4A] hover:border-[#F5622D]",
    secondary:
      "rounded-full border-[1.5px] border-[#C5CEDF] bg-white text-[#1B2A4A] hover:border-[#F5622D]",
    escuro: "rounded-full bg-[#0B1F44] text-white hover:bg-[#112B57]",
    dark: "rounded-full bg-[#0B1F44] text-white hover:bg-[#112B57]",
    link: "rounded-md px-3 text-[#F5622D] hover:underline",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Field({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block space-y-1.5">
      {label ? (
        <span className="block text-sm font-semibold text-[#6B7A99]">{label}</span>
      ) : null}
      <input
        className={`h-12 w-full rounded-lg border-[1.5px] border-[#C5CEDF] bg-white px-4 text-[16px] text-[#1B2A4A] placeholder:text-[#8FA3C4] focus:border-2 focus:border-[#F5622D] focus:outline-none ${className}`}
        {...props}
      />
    </label>
  );
}

export function Chip({
  active = false,
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={`inline-flex h-[34px] items-center rounded-full border-[1.5px] px-4 text-sm font-semibold transition cursor-pointer ${
        active
          ? "border-[#F5622D] bg-[#FFE9E0] text-[#F5622D]"
          : "border-[#C5CEDF] bg-white text-[#6B7A99] hover:border-[#F5622D]"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const BADGE_COLORS: Record<string, string> = {
  DISPONIVEL: "bg-[#1FB784]",
  Disponível: "bg-[#1FB784]",
  disponivel: "bg-[#1FB784]",
  ATIVO: "bg-[#1FB784]",
  PAGO: "bg-[#1FB784]",
  Pago: "bg-[#1FB784]",
  RESERVADO: "bg-[#F2B230]",
  Reservado: "bg-[#F2B230]",
  reservado: "bg-[#F2B230]",
  A_LIBERAR: "bg-[#F2B230]",
  "Em carência": "bg-[#F2B230]",
  EM_NEGOCIACAO: "bg-[#3E7BFA]",
  info: "bg-[#3E7BFA]",
  VENDIDO: "bg-[#5B7099]",
  Vendido: "bg-[#5B7099]",
  vendido: "bg-[#5B7099]",
  REVERTIDO: "bg-[#E5484D]",
  Revertido: "bg-[#E5484D]",
  erro: "bg-[#E5484D]",
};

export function StatusBadge({
  status,
  label,
  variant,
  children,
}: {
  status?: string;
  label?: string;
  variant?: "disponivel" | "reservado" | "vendido" | "info" | "erro";
  children?: React.ReactNode;
}) {
  const key = variant ?? status ?? "info";
  const color = BADGE_COLORS[key] ?? "bg-[#5B7099]";
  return (
    <span
      className={`inline-flex h-[26px] items-center rounded-full px-3 text-[13px] font-bold text-white ${color}`}
    >
      {children ?? label ?? status}
    </span>
  );
}
