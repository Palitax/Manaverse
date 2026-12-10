import type { Metadata, Viewport } from "next";
import { Gabarito, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GlobalModals } from "@/components/modals/global-modals";

const gabarito = Gabarito({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-gabarito",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1D1426",
  colorScheme: "dark",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Manacards+ — Von der Community. Für die Community.",
    template: "%s | Manacards+",
  },
  description:
    "Besser als jede WhatsApp-Gruppe: Verkaufen, kaufen, tauschen und suchen an einem Ort. Deine Anzeige bleibt auf Manacards+ dauerhaft aktuell — ganz ohne ständiges Reposten.",
  icons: {
    icon: [
      { url: "/redesign/grafiken/glutkranz-klein-hell.svg", type: "image/svg+xml" },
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
      className={`dark h-full antialiased ${gabarito.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-full flex flex-col bg-night text-bone font-sans selection:bg-gold selection:text-night">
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
