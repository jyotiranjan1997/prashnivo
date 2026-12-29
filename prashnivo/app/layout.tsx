import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import "./globals.css";

const font = Anek_Latin({ variable: "--font", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "Prashnivo: mock exams and AI interviews", template: "%s | Prashnivo" },
  appleWebApp: { capable: true, title: "Prashnivo", statusBarStyle: "default" },
  description: "Timed government exam papers, IT developer mocks and AI interviews. Get your score, every answer explained, and a PDF to revise from.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#2438d6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
