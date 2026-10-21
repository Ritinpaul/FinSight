import { KPISummary } from "@/lib/types";
import { formatCurrency } from "@/lib/categories";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  CheckCircle2,
  Clock,
  Sparkles,
  Percent,
} from "lucide-react";

interface KPICardsProps {
  summary: KPISummary;
}

export function KPICards({ summary }: KPICardsProps) {
  const isPositiveNet = summary.netCashflow >= 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Primary KPI Grid */}
      <div className="kpi-grid" style={{ marginBottom: "0" }}>
        {/* Net Cashflow */}
        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="card-title">Net Operating Cashflow</span>
            <div
              style={{
                padding: "6px",
                borderRadius: "6px",
                backgroundColor: isPositiveNet ? "var(--positive-soft)" : "var(--negative-soft)",
              }}
            >
              {isPositiveNet ? (
                <TrendingUp size={16} color="var(--positive)" />
              ) : (
                <TrendingDown size={16} color="var(--negative)" />
              )}
            </div>
          </div>
          <div
            className="kpi-metric"
            style={{ color: isPositiveNet ? "var(--positive)" : "var(--negative)" }}
          >
            {formatCurrency(summary.netCashflow)}
          </div>
          <div className="kpi-subtext">
            <span
              style={{
                color: isPositiveNet ? "var(--positive)" : "var(--negative)",
                fontWeight: "600",
              }}
            >
              {summary.savingsRatioPct > 0 ? `+${summary.savingsRatioPct}%` : `${summary.savingsRatioPct}%`}
            </span>
            <span>liquidity retention ratio</span>
          </div>
        </div>

        {/* Operating Inflow */}
        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="card-title">Total Operating Inflow</span>
            <div style={{ padding: "6px", borderRadius: "6px", backgroundColor: "var(--accent-blue-soft)" }}>
              <DollarSign size={16} color="var(--accent-blue)" />
            </div>
          </div>
          <div className="kpi-metric">
            {formatCurrency(summary.totalInflow)}
          </div>
          <div className="kpi-subtext">
            <span style={{ color: "var(--text-secondary)", fontWeight: "500" }}>
              Client retainers & enterprise settlements
            </span>
          </div>
        </div>

        {/* Operating Outflow */}
        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="card-title">Total Operating Outflow</span>
            <div style={{ padding: "6px", borderRadius: "6px", backgroundColor: "var(--negative-soft)" }}>
              <TrendingDown size={16} color="var(--negative)" />
            </div>
          </div>
          <div className="kpi-metric" style={{ color: "var(--text-primary)" }}>
            {formatCurrency(-summary.totalOutflow)}
          </div>
          <div className="kpi-subtext">
            <span>SaaS, vendor payables & staff payroll</span>
          </div>
        </div>

        {/* Monthly Burn Rate & Runway */}
        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="card-title">Monthly Burn & Runway</span>
            <div style={{ padding: "6px", borderRadius: "6px", backgroundColor: "var(--warning-soft)" }}>
              <Activity size={16} color="var(--warning)" />
            </div>
          </div>
          <div className="kpi-metric">
            {formatCurrency(-summary.burnRateMonthly)}
            <span style={{ fontSize: "14px", fontWeight: "500", color: "var(--text-muted)", marginLeft: "4px" }}>
              / mo
            </span>
          </div>
          <div className="kpi-subtext">
            <span style={{ color: "var(--positive)", fontWeight: "600" }}>
              {summary.runwayMonths} months
            </span>
            <span>operating runway at current burn</span>
          </div>
        </div>
      </div>

      {/* Secondary Operational Metrics Strip */}
      <div
        className="card"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "18px",
          padding: "16px 20px",
          backgroundColor: "rgba(16, 21, 34, 0.7)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ padding: "8px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)" }}>
            <CheckCircle2 size={16} color="var(--positive)" />
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Rule Classification
            </div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
              {summary.ruleClassificationPct}% Deterministic
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ padding: "8px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)" }}>
            <Sparkles size={16} color="var(--accent-blue)" />
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Heuristic / LLM Fallback
            </div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
              {summary.llmClassificationPct}% Adaptive Edge Cases
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ padding: "8px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)" }}>
            <Clock size={16} color="var(--accent-cyan)" />
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Audited Ledger Size
            </div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
              {summary.transactionCount} Verified Records
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ padding: "8px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)" }}>
            <Percent size={16} color="var(--warning)" />
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Average Transaction
            </div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
              {formatCurrency(summary.averageTransactionSize)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
