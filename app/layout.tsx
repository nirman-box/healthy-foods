import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Providers } from "./providers";
import { t } from "@/lib/i18n";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: t("common.app.title"),
  description: "Healthy foods web app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${manrope.className} bg-background text-foreground antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
