import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import "./globals.css";

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-raleway",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Regina Britto - Nutricionista",
  description: "Link tree e serviços de nutrição",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${raleway.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-surface text-brand-burgundy font-sans">
        {children}
      </body>
    </html>
  );
}
