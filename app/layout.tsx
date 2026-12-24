import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

export const metadata: Metadata = { title: "CineLog", description: "Registre, avalie e descubra filmes." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${lora.variable}`}>
      <body className="min-h-screen">
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4">
            <span aria-hidden className="flex -space-x-1">
              <i className="size-3.5 rounded-full bg-orange" />
              <i className="size-3.5 rounded-full bg-green" />
              <i className="size-3.5 rounded-full bg-cyan" />
            </span>
            <span className="font-serif text-xl font-bold text-title">CineLog</span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-faint">
          Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
        </footer>
      </body>
    </html>
  );
}
