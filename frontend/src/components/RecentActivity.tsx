import Link from "next/link";
import { Transaction } from "@/lib/types";
import { formatCurrency, formatDate, getCategoryMeta } from "@/lib/categories";
import { ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";

interface RecentActivityProps {
  transactions: Transaction[];
}

export function RecentActivity({ transactions }: RecentActivityProps) {
  const recent = transactions.slice(0, 8);

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="card-title" style={{ marginBottom: 0 }}>Recent Activity & Classification</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", backgroundColor: "var(--bg-secondary)", padding: "2px 6px", borderRadius: "4px" }}>
              Latest 8 Records
            </span>
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Real-time feed of ingested and categorized bank records.
          </p>
        </div>

        <Link
          href="/transactions"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "12px",
            color: "var(--accent-blue)",
            fontWeight: "600",
          }}
        >
          <span>View All ({transactions.length})</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Merchant</th>
              <th>Description</th>
              <th>Category</th>
              <th>Classification</th>
              <th style={{ textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((t) => {
              const isIncome = t.is_income || t.amount > 0;
              const meta = getCategoryMeta(t.category_final);

              return (
                <tr key={t.txn_id}>
                  <td style={{ color: "var(--text-secondary)", fontSize: "12px" }}>
                    {formatDate(t.txn_date)}
                  </td>
                  <td style={{ fontWeight: "600", color: "#ffffff" }}>
                    {t.merchant}
                  </td>
                  <td style={{ color: "var(--text-secondary)", maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t.description}
                  </td>
                  <td>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: "4px",
                        fontSize: "11px",
                        fontWeight: "600",
                        backgroundColor: meta.bgSoft,
                        color: meta.color,
                      }}
                    >
                      {meta.label}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {t.classification_source === "rule" || t.classification_source === "deterministic" ? (
                        <ShieldCheck size={14} color="var(--positive)" />
                      ) : (
                        <Sparkles size={14} color="var(--accent-blue)" />
                      )}
                      <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                        {t.classification_source === "deterministic"
                          ? "Ledger Sign"
                          : t.classification_source === "rule"
                          ? "Rule (0.90)"
                          : "Heuristic/LLM"}
                      </span>
                    </div>
                  </td>
                  <td
                    style={{
                      textAlign: "right",
                      fontWeight: "700",
                      color: isIncome ? "var(--positive)" : "var(--negative)",
                    }}
                  >
                    {formatCurrency(t.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
