# DESIGN.md — Ecossistema ZUVVI

Fonte única de verdade visual para Marketplace público, CRM automotivo, Portal do Representante e Admin ZUVVI.
Sincronizado com `WireFrame/SVG/04-design-system.svg` e Figma (`https://www.figma.com/design/decAZmtRk0R4593fxOB8wG`).

---

## 1. Tokens de Cor

### Primitivas
| Token | Hex | Uso |
|---|---|---|
| `--color-navy-900` | `#061430` | Fundo escuro principal (capa, sidebar, hero) |
| `--color-navy-800` | `#0B1F44` | Superfície escura alternativa / botão escuro |
| `--color-navy-700` | `#112B57` | Superfície de cards em fundo escuro / item ativo sidebar |
| `--color-navy-600` | `#22406F` | Divisores em fundo escuro |
| `--color-navy-500` | `#3A5588` | Bordas em fundo escuro |
| `--color-navy-400` | `#5B7099` | Status `Vendido` |
| `--color-slate-500` | `#6B7A99` | Texto secundário |
| `--color-slate-400` | `#8FA3C4` | Texto suavizado em fundo escuro |
| `--color-slate-300` | `#B9C6DE` | Texto de apoio em fundo escuro |
| `--color-slate-200` | `#C5CEDF` | Borda padrão em fundo claro |
| `--color-slate-100` | `#E8ECF4` | Superfície Prata (placeholders de foto, cabeçalho tabela, colunas Kanban) |
| `--color-slate-50` | `#F4F6FA` | Fundo padrão de página clara (CRM/Marketplace) |
| `--color-ink-900` | `#1B2A4A` | Texto primário em fundo claro |
| `--color-white` | `#FFFFFF` | Superfície de cards e inputs |
| `--color-orange-500` | `#F5622D` | Laranja ZUVVI (marca primária, CTAs, foco) |
| `--color-orange-100` | `#FFE9E0` | Fundo suave de destaque / chip ativo / banner de limite |
| `--color-green-500` | `#1FB784` | Status `Disponível` / sucesso |
| `--color-amber-500` | `#F2B230` | Status `Reservado` / alerta |
| `--color-red-500` | `#E5484D` | Erro / estorno / perigo |
| `--color-blue-500` | `#3E7BFA` | Informativo |

### Semânticos
- `--color-bg-page`: `#061430` (dark) | `--color-bg-muted`: `#F4F6FA` (light)
- `--color-bg-surface`: `#FFFFFF` | `--color-bg-silver`: `#E8ECF4`
- `--color-brand-primary`: `#F5622D` | `--color-brand-primary-soft`: `#FFE9E0`
- `--color-text-primary`: `#1B2A4A` | `--color-text-secondary`: `#6B7A99`
- `--color-text-on-dark`: `#FFFFFF` | `--color-text-on-dark-muted`: `#8FA3C4`
- `--color-border-default`: `#C5CEDF` | `--color-border-focus`: `#F5622D`

---

## 2. Tipografia
- **Títulos e Headings (`Poppins`, Bold 700):**
  - `Title/XL`: `38px` (`--font-display`)
  - `Heading/M`: `22px`
  - `Overline`: `20px`, `letter-spacing: 2px`, uppercase
- **Interface, Rótulos e Corpo (`Inter`):**
  - `Label/L`: `17px` SemiBold (600)
  - `Label/S`: `14px` SemiBold (600)
  - `Body/L`: `20px` Regular (400)
  - `Body/M`: `17px` Regular (400)
  - `Caption`: `13px` Bold (700)
- **Valores e placas:** usar `tabular-nums` / fonte monoespaçada onde aplicável (`ABC1D23`, `R$ 89.900`).

---

## 3. Espaçamento, Raios e Componentes Base
- **Espaçamento (`--spacing-*`):** `xs: 4px`, `sm: 8px`, `md: 16px`, `lg: 24px`, `xl: 32px`, `2xl: 48px`.
- **Raios (`--radius-*`):** `sm: 6px`, `md: 8px`, `lg: 12px`, `xl: 14px`, `pill: 24px`, `full: 999px`.
- **Componentes:**
  - `Button`: `Principal` (`#F5622D`, pill, h=48px), `Secundário` (`#FFFFFF`, borda `#C5CEDF`, pill), `Escuro` (`#0B1F44`, pill), `Link` (`#F5622D`, sem fundo).
  - `Field`: h=48px, `radius/md`, borda `1.5px #C5CEDF` (default) / `2px #F5622D` (focus).
  - `Chip`: h=34px, `radius/full`, default branco vs ativo `#FFE9E0` + borda `#F5622D`.
  - `Status Badge`: h=26px, `radius/full`, `Disponível` (`#1FB784`), `Reservado` (`#F2B230`), `Vendido` (`#5B7099`).

---

## 4. Grade e Acessibilidade (Obrigatório)
- **Grid:** 12 colunas — Desktop `1280px`, Tablet `768px`, Mobile `375px`.
- **Contraste:** texto normal `>= 4.5:1` (**WCAG 2.1 AA**).
- **Foco visível:** anel laranja `2px` (`#F5622D`) em todo elemento interativo.
- **Alvos de toque:** mínimo `44 × 44 px` no mobile.
