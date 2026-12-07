import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GlobalModals } from "@/components/modals/global-modals";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0F0E15",
  colorScheme: "dark",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "MANAFORGE — Pokémon TCG Community & Marktplatz",
    template: "%s | MANAFORGE",
  },
  description:
    "Vier Facetten, eine Community. Karten verkaufen, kaufen, 1:1 tauschen und suchen — mit direkter Discord-Synchronisation.",
  icons: {
    icon: [
      { url: "/brand/logo/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="de"
      className={`dark h-full antialiased ${archivo.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-full flex flex-col bg-night text-bone font-sans selection:bg-bone selection:text-night">
        <a href="#main-content" className="skip-link">
          Zum Inhalt springen
        </a>
        <StoreProvider>
          <Navbar />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 outline-none"
          >
            {children}
          </main>
          <Footer />
          <GlobalModals />
        </StoreProvider>
      </body>
    </html>
  );
}
