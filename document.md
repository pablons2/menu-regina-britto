# Regina Britto — Nutricionista · Design System & Guia de Migração para Next.js + Tailwind

Este documento faz duas coisas:

1. **Extrai o design system** do projeto atual (site estático em HTML + Tailwind via CDN).
2. Fornece um **passo a passo** para recriar o projeto em **Next.js (App Router) + Tailwind CSS**, reaproveitando a mesma identidade visual.

O projeto atual é uma página estilo *link-in-bio* (linktree) para a nutricionista Regina Britto, com atendimentos em Maceió e Piranhas (AL).

---

## 1. Identidade Visual

A marca combina uma **fatia de fruta cítrica dourada** (com folha verde-sálvia) e a tipografia serifada elegante "Regina Britto · Nutricionista". A sensação geral é **acolhedora, natural, feminina e leve** — tons pastéis quentes sobre um fundo creme.

### 1.1 Paleta de Cores

Cores extraídas diretamente do HTML/CSS/JS existentes (`index.html`, `static/main.js`, `curriculo.html`) e do logo.

| Token              | Hex        | Uso no projeto atual                                        |
| ------------------ | ---------- | ---------------------------------------------------------- |
| `background`       | `#fff9f6`  | Fundo da página (`bg-[#fff9f6]`, `theme-color`)            |
| `wine` (primária)  | `#5e2c35`  | Texto principal, ícones sociais, texto dos botões rosa     |
| `sage`             | `#83907b`  | Slogan "Transformando vidas através da nutrição"           |
| `pink-soft`        | `#f8d9de`  | Fundo dos botões primários (Formulário, Clínicas)          |
| `green-soft`       | `#c9d7b5`  | Fundo dos botões de localização (Maceió, Piranhas)         |
| `green-text`       | `#374030`  | Texto sobre os botões verdes                               |
| `gold`             | `#c9a24a`* | Cor do logo (fatia cítrica + tipografia da marca)          |
| `pink-accent`      | `pink-400` | Destaques de texto (`text-pink-400` no currículo)          |
| `white`            | `#ffffff`  | Borda da foto de perfil, texto sobre overlays escuros      |

\* `gold` é aproximado a partir do logo (não há token exato no código). Ajuste conforme o arquivo de marca.

### 1.2 Tipografia

- **Raleway** (pesos 600 e 700) — importada em `static/style.css` via Google Fonts; fonte principal da identidade.
- **Montserrat** — usada na variação `web_site.html`.
- **Sans-serif do sistema** (`font-sans`) — usada na home (`index.html`).

Recomendação para o Next.js: padronizar em **Raleway** (via `next/font/google`) como fonte de marca.

### 1.3 Espaçamento, Raios e Sombras

- **Botões (pílula):** `rounded-full`, padding vertical generoso (`py-4`), largura `w-[90%]`, `shadow-sm`/`shadow`.
- **Foto de perfil:** círculo (`rounded-full`), `border-4 border-white`, `shadow-md`, `w-32 h-32`, `object-cover`.
- **Logo:** contido (`object-contain`), entre `200px` e `300px`.
- **Interação:** transição suave com `transition hover:brightness-95` em todos os botões/links de ação.
- **Layout:** conteúdo centralizado (`flex flex-col items-center`), espaçamentos verticais com `space-y-4` / `mt-6` / `mt-8`.

### 1.4 Iconografia

- **Font Awesome 6** (via CDN/kit) para ícones sociais: WhatsApp, Instagram, LinkedIn.
- Ícones em `text-2xl`, cor `#5e2c35`, agrupados com `space-x-6`.

### 1.5 Componentes identificados

| Componente          | Descrição                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------- |
| **Logo + slogan**   | Logo centralizado + texto "Transformando vidas através da nutrição" em `sage`.                 |
| **Avatar**          | Foto circular de Regina com borda branca e sombra.                                             |
| **Menu de botões**  | Lista de botões-pílula (gerada por JS em `main.js`): Formulário, Maceió, Piranhas, Clínicas.   |
| **Botão primário**  | Fundo `pink-soft`, texto `wine`.                                                               |
| **Botão localização** | Fundo `green-soft`, texto `green-text`.                                                      |
| **Barra social**    | Linha de ícones (WhatsApp / Instagram / LinkedIn).                                             |
| **Modal Clínicas**  | Overlay escuro (`bg-black/70`) com links das clínicas parceiras (Físio+Recovery, Nutriclin).   |

### 1.6 Conteúdo / Dados (do `main.js`)

Os itens do menu vêm de um array — bom candidato a virar dado tipado em `data/menu.ts`:

```js
[
  { item_name: 'Formulário Pré Cadastro', link: 'https://form.jotform.com/243107544269660', variant: 'primary' },
  { item_name: 'Maceió',   link: 'https://wa.me/5582988287425?text=...', variant: 'location' },
  { item_name: 'Piranhas', link: 'https://wa.me/5582988287425?text=...', variant: 'location' },
  { item_name: 'Clínicas', onclick: 'OpenModal()',                       variant: 'location' },
]
```

Links relevantes:
- **WhatsApp:** `https://wa.me/5582988287425`
- **Instagram:** `https://www.instagram.com/nutrii_reginabritto/`
- **Formulário (JotForm):** `https://form.jotform.com/243107544269660`
- **Domínio:** `nutrireginabritto.com.br`

---

## 2. Guia: criar o projeto em Next.js + Tailwind

### 2.1 Pré-requisitos

- Node.js 18.18+ (recomendado LTS 20+)
- npm, pnpm ou yarn

### 2.2 Criar o projeto

```bash
npx create-next-app@latest regina-britto --typescript --tailwind --app --eslint --src-dir --import-alias "@/*"
cd regina-britto
```

Isso já configura **Tailwind CSS** automaticamente. Estrutura resultante (resumo):

```
src/
  app/
    layout.tsx
    page.tsx
    globals.css
public/
tailwind.config.ts
```

### 2.3 Fonte da marca (Raleway)

Em `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import "./globals.css";

const raleway = Raleway({ subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Regina Britto | Nutricionista - Maceió e Piranhas",
  description:
    "Acompanhe Regina Britto, nutricionista que transforma vidas através da nutrição. Atendimentos em Maceió e Piranhas.",
  themeColor: "#fff9f6",
  openGraph: {
    title: "Regina Britto | Nutricionista",
    description: "Transformando vidas através da nutrição.",
    url: "https://nutrireginabritto.com.br/",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${raleway.className} bg-background text-wine`}>{children}</body>
    </html>
  );
}
```

### 2.4 Configurar o Design System no Tailwind

Em `tailwind.config.ts`, registre os tokens da marca:

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#fff9f6",
        wine: "#5e2c35",
        sage: "#83907b",
        "pink-soft": "#f8d9de",
        "green-soft": "#c9d7b5",
        "green-text": "#374030",
        gold: "#c9a24a",
      },
      boxShadow: {
        pill: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
      },
      borderRadius: {
        pill: "9999px",
      },
    },
  },
  plugins: [],
};

export default config;
```

> Alternativa (Tailwind v4): definir os tokens em `@theme` dentro de `globals.css` usando `--color-*`.

### 2.5 Ícones

Instale uma biblioteca de ícones React (evita o CDN do Font Awesome):

```bash
npm install react-icons
```

Uso: `import { FaWhatsapp, FaInstagram, FaLinkedinIn } from "react-icons/fa";`

### 2.6 Dados do menu (tipados)

Crie `src/data/menu.ts`:

```ts
export type MenuVariant = "primary" | "location";

export interface MenuItem {
  label: string;
  href?: string;
  variant: MenuVariant;
  action?: "openClinicas";
}

export const WHATSAPP =
  "https://wa.me/5582988287425?text=Ol%C3%A1+Nutri+Regina+Britto%2C+vim+pelo+seu+link+e+quero+agendar+uma+consulta%21";

export const menuItems: MenuItem[] = [
  { label: "Formulário Pré Cadastro", href: "https://form.jotform.com/243107544269660", variant: "primary" },
  { label: "Maceió", href: WHATSAPP, variant: "location" },
  { label: "Piranhas", href: WHATSAPP, variant: "location" },
  { label: "Clínicas", variant: "location", action: "openClinicas" },
];

export const clinicas = [
  {
    label: "FÍSIO + RECOVERY",
    href: "https://www.google.com/maps/dir/-9.6678596,-35.7516062/fisio+mais+recovery/@-9.6687007,-35.7533445,17z",
  },
  {
    label: "NUTRICLIN",
    href: "https://www.google.com/maps/dir//Harmony+Medical+Center",
  },
];
```

### 2.7 Componente de botão-pílula

Crie `src/components/PillButton.tsx`:

```tsx
import Link from "next/link";
import { clsx } from "clsx"; // npm i clsx

const variants = {
  primary: "bg-pink-soft text-wine",
  location: "bg-green-soft text-green-text",
} as const;

interface Props {
  href?: string;
  variant: keyof typeof variants;
  onClick?: () => void;
  children: React.ReactNode;
}

export function PillButton({ href, variant, onClick, children }: Props) {
  const cls = clsx(
    "w-[90%] py-4 rounded-full text-center font-medium shadow-sm transition hover:brightness-95 cursor-pointer",
    variants[variant]
  );
  if (href) {
    return (
      <Link href={href} target="_blank" className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
```

### 2.8 Página principal (`src/app/page.tsx`)

Recria a home atual usando os tokens e componentes acima:

```tsx
"use client";
import Image from "next/image";
import { useState } from "react";
import { FaWhatsapp, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { PillButton } from "@/components/PillButton";
import { menuItems, clinicas, WHATSAPP } from "@/data/menu";

export default function Home() {
  const [open, setOpen] = useState(false);
  return (
    <main className="min-h-screen bg-background text-center px-4 py-6 flex flex-col items-center">
      {/* Logo + slogan */}
      <Image src="/imgs/logo.png" alt="Regina Britto Nutricionista" width={300} height={300}
        className="object-contain" priority />
      <span className="text-sage font-bold">Transformando vidas através da nutrição</span>

      {/* Avatar */}
      <div className="mt-6">
        <Image src="/imgs/regina.png" alt="Regina Britto" width={128} height={128}
          className="w-32 h-32 object-cover rounded-full border-4 border-white shadow-md" />
      </div>

      {/* Menu de botões */}
      <nav className="w-full flex flex-col items-center mt-6 space-y-4">
        {menuItems.map((item) =>
          item.action === "openClinicas" ? (
            <PillButton key={item.label} variant={item.variant} onClick={() => setOpen(true)}>
              {item.label}
            </PillButton>
          ) : (
            <PillButton key={item.label} href={item.href} variant={item.variant}>
              {item.label}
            </PillButton>
          )
        )}
      </nav>

      {/* Social */}
      <div className="flex space-x-6 mt-8 text-2xl text-wine">
        <a href={WHATSAPP} target="_blank" aria-label="WhatsApp"><FaWhatsapp /></a>
        <a href="https://www.instagram.com/nutrii_reginabritto/" target="_blank" aria-label="Instagram"><FaInstagram /></a>
        <a href="#" aria-label="LinkedIn"><FaLinkedinIn /></a>
      </div>

      {/* Modal Clínicas */}
      {open && (
        <div className="fixed inset-0 bg-black/70 flex flex-col justify-center items-center z-50 space-y-4 p-6">
          {clinicas.map((c) => (
            <a key={c.label} href={c.href} target="_blank"
              className="bg-pink-soft text-wine font-semibold py-4 px-6 rounded-full shadow hover:brightness-95 transition w-[90%] text-center">
              {c.label}
            </a>
          ))}
          <button type="button" className="text-white" onClick={() => setOpen(false)}>voltar</button>
        </div>
      )}
    </main>
  );
}
```

### 2.9 Assets (imagens)

Copie a pasta de imagens do projeto atual para `public/`:

```bash
cp -r ../menu-regina-britto/static/imgs public/imgs
```

Referencie no código como `/imgs/logo.png`, `/imgs/regina.png`, etc. Use o componente `next/image` para otimização automática.

### 2.10 Rodar em desenvolvimento

```bash
npm run dev
# http://localhost:3000
```

### 2.11 Build e Deploy

```bash
npm run build && npm start
```

- **Deploy recomendado:** Vercel (integração nativa com Next.js).
- Manter o domínio `nutrireginabritto.com.br` (hoje configurado via `CNAME` do GitHub Pages) apontando para o novo host.
- Se preferir manter GitHub Pages, use `output: "export"` no `next.config.js` para gerar site estático (mas isso desabilita recursos server-side).

---

## 3. Checklist de paridade com o site atual

- [ ] Fundo creme `#fff9f6` aplicado globalmente
- [ ] Logo + slogan em `sage`
- [ ] Foto circular com borda branca e sombra
- [ ] Botão "Formulário Pré Cadastro" (rosa) apontando para o JotForm
- [ ] Botões "Maceió" e "Piranhas" (verde) apontando para o WhatsApp
- [ ] Botão "Clínicas" abrindo o modal com Físio+Recovery e Nutriclin
- [ ] Barra de ícones sociais (WhatsApp, Instagram, LinkedIn)
- [ ] Metadados/SEO e Open Graph preservados
- [ ] Fonte Raleway carregada
- [ ] Domínio configurado no deploy

---

## 4. Referências no código-fonte atual

- `index.html` — home (link-in-bio), tokens de cor, estrutura de layout
- `static/main.js` — dados do menu, variantes de botão, lógica do modal
- `static/style.css` — import da fonte Raleway, estilos base do modal
- `curriculo.html` — variação com `pink-400` e layout de currículo
- `web_site.html` — versão landing page completa (W3.CSS) — referência de conteúdo (Sobre, Locais de atendimento, Contato)
- `static/imgs/` — logo, foto da nutri e imagens das clínicas
