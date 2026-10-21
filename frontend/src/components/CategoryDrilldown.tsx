"use client";

import { useState } from "react";
import { CategoryBreakdown, Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/categories";
import {
  FolderKanban,
  TrendingDown,
  Building2,
  Receipt,
  ArrowUpRight,
  Sparkles,
  Info,
} from "lucide-react";

interface CategoryDrilldownProps {
  categories: CategoryBreakdown[];
  transactions: Transaction[];
}

export function CategoryDrilldown({ categories, transactions }: CategoryDrilldownProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories[0]?.category || "payroll"
  );

  const activeCategory =
    categories.find((c) => c.category === selectedCategory) || categories[0];

  // Filter transactions belonging to this category
  const categoryTransactions = transactions
    .filter((t) => t.category_final === selectedCategory)
    .slice(0, 8);

  // Group top merchants in this category
  const merchantMap: Record<string, { total: number; count: number }> = {};
  for (const t of transactions.filter((t) => t.category_final === selectedCategory)) {
    if (!merchantMap[t.merchant]) {
      merchantMap[t.merchant] = { total: 0, count: 0 };
    }
    merchantMap[t.merchant].total += Math.abs(t.amount);
    merchantMap[t.merchant].count += 1;
  }

  const topMerchants = Object.keys(merchantMap)
    .map((m) => ({
      merchant: m,
      total: merchantMap[m].total,
      count: merchantMap[m].count,
    }))
    .sort((a, b) => b.total - a.total);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Category Selection Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "16px",
        }}
      >
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.category;

          return (
            <div
              key={cat.category}
              onClick={() => setSelectedCategory(cat.category)}
              className="card"
              style={{
                cursor: "pointer",
                borderColor: isSelected ? cat.color : "var(--border-subtle)",
                boxShadow: isSelected ? `0 0 16px ${cat.color}22` : "none",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                position: "relative",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    color: cat.color,
                  }}
                >
                  {cat.label}
                </span>

                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "600",
                    padding: "2px 8px",
                    borderRadius: "10px",
                    backgroundColor: "var(--bg-secondary)",
                    color: "var(--text-muted)",
                  }}
                >
                  {cat.percentage}% budget
                </span>
              </div>

              <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-primary)" }}>
                {formatCurrency(-cat.totalAmount)}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "12px",
                  color: "var(--text-muted)",
                  borderTop: "1px solid var(--border-subtle)",
                  paddingTop: "8px",
                }}
              >
                <span>{cat.count} total records</span>
                <span>avg: {formatCurrency(-cat.averageAmount)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Category Drilldown Panel */}
      {activeCategory && (
        <div
          className="card"
          style={{
            borderLeft: `4px solid ${activeCategory.color}`,
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#ffffff" }}>
                  {activeCategory.label} • Deep Dive
                </h3>
                <span
                  style={{
                    fontSize: "11px",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    backgroundColor: `${activeCategory.color}22`,
                    color: activeCategory.color,
                    fontWeight: "600",
                  }}
                >
                  {activeCategory.category}
                </span>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px" }}>
                {activeCategory.insight}
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Total Incurred</div>
              <div style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-primary)" }}>
                {formatCurrency(-activeCategory.totalAmount)}
              </div>
            </div>
          </div>

          {/* Drilldown content: Top Merchants + Recent Ledger Sample */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
            {/* Top Merchant Contributors */}
            <div
              style={{
                backgroundColor: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                padding: "16px",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Building2 size={15} color="var(--accent-blue)" />
                <span>Primary Vendor Contributors</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {topMerchants.map((m) => (
                  <div
                    key={m.merchant}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "12px",
                      padding: "6px 0",
                      borderBottom: "1px dashed var(--border-subtle)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: "600", color: "var(--text-primary)" }}>{m.merchant}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: "11px" }}>{m.count} invoices / transactions</div>
                    </div>
                    <div style={{ fontWeight: "700", color: "var(--text-primary)" }}>
                      {formatCurrency(-m.total)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Category Transactions */}
            <div
              style={{
                backgroundColor: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                padding: "16px",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Receipt size={15} color="var(--positive)" />
                <span>Recent Audited Line Items</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {categoryTransactions.map((t) => (
                  <div
                    key={t.txn_id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "12px",
                      padding: "6px 0",
                      borderBottom: "1px dashed var(--border-subtle)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: "500", color: "var(--text-primary)" }}>{t.description}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: "11px" }}>
                        {formatDate(t.txn_date)} • <code>{t.account_id}</code>
                      </div>
                    </div>
                    <div style={{ fontWeight: "700", color: "var(--negative)" }}>
                      {formatCurrency(t.amount)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
