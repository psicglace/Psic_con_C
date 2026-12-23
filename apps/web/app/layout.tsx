import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Psicología con Cecil",
    template: "%s | Psicología con Cecil"
  },
  description: "Psicología, orientación vocacional y acompañamiento para construir decisiones con sentido."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
