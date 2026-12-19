import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gesres · Sushi",
  description: "Gestão e app do restaurante de sushi",
  appleWebApp: { capable: true, title: "Sushi", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ff6b47",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-PT" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
