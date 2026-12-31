import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title: "Treino | Catálogo de exercícios", description:"Encontra exercícios e vê a técnica em vídeo."};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="pt-PT"><body>{children}</body></html>;
}
