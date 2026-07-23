# Design System Otimizado — Regina Britto

Este documento consolida os tokens de design e os padrões de UI, com melhorias estruturais focadas em **Next.js (App Router)**, **TypeScript** e **Tailwind CSS**. A arquitetura foi pensada para garantir escalabilidade, performance avançada de frontend e acessibilidade (a11y).

## 1. Identidade Visual (Paleta Semântica)

A paleta foi reorganizada em categorias semânticas (`surface`, `brand`, `accent`) para facilitar a manutenção de longo prazo, a possível criação de temas e o uso fluido das classes utilitárias no código.

| Categoria | Nome do Token | Valor Hex | Uso Principal |
| :--- | :--- | :--- | :--- |
| **Surface** | `surface` | `#fff9f6` | Fundo principal da página (Cream) |
| **Brand** | `brand-burgundy`| `#5e2c35` | Ícones sociais, texto principal |
| **Brand** | `brand-sage` | `#83907b` | Textos de apoio, tagline |
| **Brand** | `brand-forest` | `#374030` | Textos sobre botões secundários |
| **Accent**| `accent-pink` | `#f8d9de` | Background de botões primários |
| **Accent**| `accent-green` | `#c9d7b5` | Background de botões secundários |
| **Overlay**| `modal-overlay` | `rgba(0,0,0,0.7)` | Fundo escuro para modais |

---

## 2. Configuração do Tailwind (`tailwind.config.ts`)

O arquivo foi limpo e as cores agrupadas. A fonte é mapeada diretamente de uma variável CSS para aproveitar a injeção nativa do Next.js.

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#fff9f6',
        },
        brand: {
          burgundy: '#5e2c35',
          sage: '#83907b',
          forest: '#374030',
        },
        accent: {
          pink: '#f8d9de',
          green: '#c9d7b5',
        }
      },
      fontFamily: {
        // A variável --font-raleway será injetada via Next/Font
        sans: ['var(--font-raleway)', 'sans-serif'], 
      },
    },
  },
  plugins: [],
}
export default config
```

---

## 3. Otimização de Fontes e Layout Base (`app/layout.tsx`)

A fonte é carregada nativamente no servidor utilizando `next/font/google`. Isso elimina completamente o Layout Shift (CLS) e remove a necessidade de chamadas `@import` custosas no arquivo CSS global.

```tsx
import { Raleway } from 'next/font/google'
import './globals.css'
import { ReactNode } from 'react'

const raleway = Raleway({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-raleway',
  display: 'swap',
})

export const metadata = {
  title: 'Regina Britto - Nutricionista',
  description: 'Link tree e serviços de nutrição',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={raleway.variable}>
      <body className="font-sans bg-surface text-brand-burgundy text-center antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
```

---

## 4. CSS Global Limpo (`app/globals.css`)

Com as melhorias de configuração, o CSS global torna-se extremamente enxuto.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Toda estilização customizada foi migrada para o Tailwind config e componentes React */
```

---

## 5. Componentes Reutilizáveis e Tipados

Foram aplicados padrões robustos do React com tipagem rigorosa para garantir a consistência técnica do projeto.

### 5.1 Botão Padronizado com Acessibilidade (`components/Button.tsx`)
Adicionados estados de `focus` visuais (`ring`) e suporte flexível a variantes.

```tsx
import { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
  children: ReactNode
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const baseStyles = "font-medium py-4 px-6 rounded-full shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface w-full max-w-[90%] mx-auto"
  
  const variants = {
    primary: "bg-accent-pink text-brand-burgundy hover:brightness-95 focus:ring-brand-burgundy",
    secondary: "bg-accent-green text-brand-forest hover:brightness-95 focus:ring-brand-forest"
  }

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  )
}
```

### 5.2 Avatar Otimizado (`components/Avatar.tsx`)
Substituição da tag `<img>` comum pelo `next/image` para lidar com carregamento assíncrono (lazy loading), compressão de formato e `priority` em imagens "above the fold".

```tsx
import Image from 'next/image'

interface AvatarProps {
  src: string
  alt: string
}

export function Avatar({ src, alt }: AvatarProps) {
  return (
    <div className="relative w-32 h-32 mx-auto">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover rounded-full border-4 border-white shadow-md"
        sizes="(max-width: 128px) 100vw, 128px"
        priority
      />
    </div>
  )
}
```

### 5.3 Barra de Ícones Sociais (`components/SocialLinks.tsx`)

```tsx
import { ReactNode } from 'react'

interface SocialLinkProps {
  href: string
  icon: ReactNode
  label: string
}

export function SocialLinks({ links }: { links: SocialLinkProps[] }) {
  return (
    <div className="flex justify-center space-x-6 mt-8 text-2xl text-brand-burgundy">
      {links.map((link, idx) => (
        <Link 
          key={idx} 
          href={link.href} 
          aria-label={link.label}
          className="hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-brand-burgundy rounded-full p-1"
          target="_blank"
          rel="noopener noreferrer"
        >
          {link.icon}
        </Link>
      ))}
    </div>
  )
}
```
