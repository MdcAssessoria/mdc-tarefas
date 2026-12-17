import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ledgra Conecta",
  applicationName: "Ledgra Conecta",
  description: "Intranet: comunicados, leitura obrigatória, normas e procedimentos da empresa.",
  icons: { icon: "/conecta.svg" },
};
export const viewport: Viewport = { themeColor: "#0E3B5C", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
