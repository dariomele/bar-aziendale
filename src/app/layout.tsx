import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Nav } from "@/components/shared/nav";

export const metadata: Metadata = {
  title: "Bar Aziendale",
  description: "Gestione consumi e debiti del bar aziendale",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-secondary/30">
        <Nav />
        <main className="container max-w-5xl pb-24 pt-4 md:pb-10">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
