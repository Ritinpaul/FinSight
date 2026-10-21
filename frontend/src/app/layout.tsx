import type { Metadata } from "next";
import "./globals.css";
import { Navigation } from "@/components/Navigation";
import { TopHeader } from "@/components/TopHeader";

export const metadata: Metadata = {
  title: "FinSight — Cashflow & Spend Intelligence Platform",
  description:
    "Production-grade financial analytics dashboard, transaction categorization engine, and decision support platform for SME operations.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <Navigation />
          <div className="main-content">
            <TopHeader />
            <main className="page-container">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
