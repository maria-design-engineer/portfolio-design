import type { Metadata, Viewport } from "next";
import "./globals.css";
import "ds/styles.css";
import { MotionProvider } from "@/components/MotionProvider";

export const metadata: Metadata = { title: "Портфолио: продуктовый дизайн и разработка" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "only light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body><MotionProvider>{children}</MotionProvider></body>
    </html>
  );
}
