"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    badge: "Live",
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: ReceiptText,
    badge: null,
  },
  {
    label: "Spend Categories",
    href: "/categories",
    icon: PieChart,
    badge: null,
  },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
            }}
          >
            <TrendingUp size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "-0.01em" }}>
              FinSight
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", letterSpacing: "0.02em" }}>
              CASHFLOW INTELLIGENCE
            </div>
          </div>
        </div>

        <div style={{ marginTop: "12px" }}>
          <span className="ey-badge">EY Project RISE Portfolio</span>
        </div>
      </div>

      {/* Main Navigation Links */}
      <nav style={{ padding: "18px 14px", flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
        <div
          style={{
            fontSize: "11px",
            fontWeight: "600",
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            padding: "6px 10px",
            marginBottom: "4px",
          }}
        >
          Analytics & Reporting
        </div>

        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: "var(--radius-sm)",
                fontSize: "13px",
                fontWeight: isActive ? "600" : "500",
                color: isActive ? "#ffffff" : "var(--text-secondary)",
                backgroundColor: isActive ? "var(--accent-blue-soft)" : "transparent",
                borderLeft: isActive ? "3px solid var(--accent-blue)" : "3px solid transparent",
                transition: "all 0.15s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Icon
                  size={17}
                  color={isActive ? "var(--accent-blue)" : "var(--text-muted)"}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: "600",
                    padding: "2px 6px",
                    borderRadius: "4px",
                    backgroundColor: "var(--positive-soft)",
                    color: "var(--positive)",
                  }}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div
          style={{
            fontSize: "11px",
            fontWeight: "600",
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            padding: "16px 10px 6px 10px",
            marginTop: "8px",
          }}
        >
          Data Architecture
        </div>

        <div
          style={{
            padding: "12px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "rgba(16, 21, 34, 0.6)",
            border: "1px solid var(--border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
            <FileSpreadsheet size={15} color="var(--accent-cyan)" />
            <span style={{ color: "var(--text-secondary)", fontWeight: "500" }}>50,000 Record Model</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
            <ShieldCheck size={15} color="var(--positive)" />
            <span style={{ color: "var(--text-secondary)", fontWeight: "500" }}>FastAPI Schema Gate</span>
          </div>
        </div>
      </nav>

      {/* Recruiter / Profile Footer */}
      <div
        style={{
          padding: "16px 20px",
          borderTop: "1px solid var(--border-subtle)",
          backgroundColor: "rgba(10, 13, 20, 0.6)",
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "4px" }}>
          EY Project RISE
        </div>
        <div style={{ fontSize: "11px", color: "var(--text-muted)", lineHeight: "1.4" }}>
          Learning Deployment Specialist Portfolio Candidate
        </div>
      </div>
    </aside>
  );
}
