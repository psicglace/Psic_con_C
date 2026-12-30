import type { Metadata } from "next";
import { League_Spartan, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const leagueSpartan = League_Spartan({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body-fallback",
});

export const metadata: Metadata = {
  title: "Psicología con Cecil | Acompañamiento Psicológico y Orientación Vocacional",
  description:
    "Espacio profesional de psicología clínica, procesos terapéuticos y orientación vocacional.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${leagueSpartan.variable} ${plusJakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}