
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VYRO — Ski Performance",
  description: "Твоя спортивная лаборатория лыжных гонок.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
