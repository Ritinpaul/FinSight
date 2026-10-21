import transactionsData from "@/data/transactions.json";
import { Transaction } from "@/lib/types";
import { getCategoryBreakdown } from "@/lib/analytics";
import { formatCurrency } from "@/lib/categories";
import { SpendAllocationBar } from "@/components/SpendAllocationBar";
import { CategoryDrilldown } from "@/components/CategoryDrilldown";
import { PieChart, TrendingDown, DollarSign, Lightbulb } from "lucide-react";

export default function CategoriesPage() {
  const transactions = transactionsData as Transaction[];
  const categories = getCategoryBreakdown(transactions);
  const totalOutflow = categories.reduce((acc, c) => acc + c.totalAmount, 0);
  const topCategory = categories[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Page Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <span className="ey-badge">Cost Accounting & Reporting</span>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              • {categories.length} Operational Cost Centers
            </span>
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#ffffff", letterSpacing: "-0.01em" }}>
            Operating Spend by Category & Cost Center
          </h2>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px", maxWidth: "720px", lineHeight: "1.5" }}>
            Comprehensive expenditure allocation across validated business categories, vendor concentration metrics and automated cost-control observations.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            padding: "12px 18px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Total Audited Spend
            </div>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "var(--negative)" }}>
              {formatCurrency(-totalOutflow)}
            </div>
          </div>
          <div style={{ borderLeft: "1px solid var(--border-subtle)", paddingLeft: "16px" }}>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
              Primary Outflow
            </div>
            <div style={{ fontSize: "14px", fontWeight: "700", color: topCategory?.color || "var(--text-primary)" }}>
              {topCategory?.label} ({topCategory?.percentage}%)
            </div>
          </div>
        </div>
      </div>

      {/* Stacked Spend Distribution Bar */}
      <SpendAllocationBar categories={categories} />

      {/* Interactive Category Drilldown Grid & Vendor Breakout */}
      <CategoryDrilldown categories={categories} transactions={transactions} />

      {/* Strategic Observations / EY Business Insights Box */}
      <div
        className="card"
        style={{
          backgroundColor: "rgba(16, 21, 34, 0.7)",
          border: "1px solid var(--border-strong)",
          display: "flex",
          gap: "16px",
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            padding: "10px",
            borderRadius: "8px",
            backgroundColor: "rgba(245, 158, 11, 0.12)",
            color: "var(--warning)",
            flexShrink: 0,
          }}
        >
          <Lightbulb size={20} />
        </div>
        <div>
          <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#ffffff", marginBottom: "4px" }}>
            Operational Process Improvement Observation
          </h4>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
            Payroll and commercial facilities account for over 55% of recurring outlays. Meanwhile, SaaS subscriptions represent high transaction frequency across 6 distinct billing accounts. Consolidating enterprise cloud infrastructure under centralized procurement agreements represents an immediate 8-12% cost rationalization opportunity without disrupting technical operations.
          </p>
        </div>
      </div>
    </div>
  );
}
