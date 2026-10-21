"use client";

import { usePathname } from "next/navigation";
import { Calendar, Download, RefreshCw, BarChart3 } from "lucide-react";

export function TopHeader() {
  const pathname = usePathname();

  const getPageInfo = () => {
    switch (pathname) {
      case "/transactions":
        return {
          title: "General Ledger & Transactions",
          subtitle: "Audited transaction records, rule classifications, and validation status",
        };
      case "/categories":
        return {
          title: "Spend Category Analytics",
          subtitle: "Operational expenditure breakdown, category distribution, and variance",
        };
      default:
        return {
          title: "Executive Cashflow Dashboard",
          subtitle: "Real-time liquidity metrics, burn rate, and financial decision support",
        };
    }
  };

  const { title, subtitle } = getPageInfo();

  return (
    <header className="top-header">
      <div>
        <h1 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)", letterSpacing: "-0.01em" }}>
          {title}
        </h1>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
          {subtitle}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div className="live-pill">
          <span className="live-dot" />
          <span>Demo Data Engine Active</span>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            fontSize: "12px",
            color: "var(--text-secondary)",
          }}
        >
          <Calendar size={14} color="var(--text-muted)" />
          <span>180-Day Rolling Audit</span>
        </div>
      </div>
    </header>
  );
}
