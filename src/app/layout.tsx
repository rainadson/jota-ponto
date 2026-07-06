import type { Metadata, Viewport } from "next";
import { Archivo_Black, IBM_Plex_Mono, Public_Sans } from "next/font/google";
import { InstallBanner } from "@/components/ui/install-banner";
import "./globals.css";

const archivoBlack = Archivo_Black({
  variable: "--font-archivo",
  weight: "400",
  subsets: ["latin"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jota Ponto",
  description: "Registo de ponto",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Jota Ponto",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F2F52",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-PT"
      className={`${archivoBlack.variable} ${publicSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-papel text-tinta font-sans">
        {children}
        <InstallBanner />
      </body>
    </html>
  );
}
