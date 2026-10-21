import Link from "next/link";
import transactionsData from "@/data/transactions.json";
import { Transaction } from "@/lib/types";
import { getKPISummary, getMonthlyCashflow, getCategoryBreakdown } from "@/lib/analytics";
import { KPICards } from "@/components/KPICards";
import { CashflowChart } from "@/components/CashflowChart";
import { SpendAllocationBar } from "@/components/SpendAllocationBar";
import { RecentActivity } from "@/components/RecentActivity";
import {
  ArrowRight,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  BarChart3,
  Calendar,
} from "lucide-react";

export default function DashboardPage() {
  const transactions = transactionsData as Transaction[];
  const summary = getKPISummary(transactions);
  const monthlyCashflow = getMonthlyCashflow(transactions);
  const categoryBreakdown = getCategoryBreakdown(transactions);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Executive Hero Banner */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, rgba(22, 28, 45, 0.95), rgba(16, 21, 34, 0.95))",
          border: "1px solid var(--border-strong)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: "350px",
            height: "100%",
            background: "radial-gradient(circle at top right, rgba(59, 130, 246, 0.14), transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "18px",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span className="ey-badge">EY Project RISE • Case Study</span>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                • 180-Day Automated Audit
              </span>
            </div>
            <h2 style={{ fontSize: "22px", fontWeight: "700", letterSpacing: "-0.02em", color: "#ffffff" }}>
              SME Financial Health & Liquidity Overview
            </h2>
            <p
              style={{
                fontSize: "13px",
                color: "var(--text-secondary)",
                marginTop: "6px",
                maxWidth: "720px",
                lineHeight: "1.5",
              }}
            >
              FinSight automates transaction intake, schema validation, and hybrid rule-based categorization to provide decision-ready visibility into operating burn rates, cashflow stability, and expense concentration.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <Link href="/transactions" className="btn btn-primary">
              <span>View Ledger ({transactions.length})</span>
              <ArrowRight size={15} />
            </Link>
            <Link href="/categories" className="btn btn-secondary">
              <BarChart3 size={15} />
              <span>Spend Breakdown</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <KPICards summary={summary} />

      {/* Analytics Visualizer: Cashflow Trend + Category Distribution */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))",
          gap: "24px",
        }}
      >
        <CashflowChart data={monthlyCashflow} />
        <SpendAllocationBar categories={categoryBreakdown} />
      </div>

      {/* Recent Ledger Activity */}
      <RecentActivity transactions={transactions} />

      {/* Technical Architecture & Decision Support for Reviewers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "18px" }}>
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
            <ShieldCheck size={18} color="var(--accent-blue)" />
            <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>
              Data Ingestion & Integrity
            </h3>
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
            The ingestion pipeline standardizes multi-format dates, enforces numeric amount validation, and assigns deterministic SHA-1 deduplication keys across 50,000+ transaction batches.
          </p>
        </div>

        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
            <Cpu size={18} color="var(--accent-cyan)" />
            <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>
              Hybrid Categorization Engine
            </h3>
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
            Transactions execute deterministic merchant-rule matching first for high-confidence classification (0.90 threshold), gracefully falling back to LLM or heuristic categorization for 100% coverage.
          </p>
        </div>

        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
            <Layers size={18} color="var(--purple)" />
            <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>
              Stakeholder Decision Support
            </h3>
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
            Transforms fragmented financial data into actionable executive KPIs, runway forecasting, and category concentration metrics tailored for enterprise operational reviews.
          </p>
        </div>
      </div>
    </div>
  );
}
