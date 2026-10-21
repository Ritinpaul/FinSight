import transactionsData from "@/data/transactions.json";
import { Transaction } from "@/lib/types";
import { TransactionTable } from "@/components/TransactionTable";
import { ReceiptText, FileSpreadsheet, ShieldCheck } from "lucide-react";

export default function TransactionsPage() {
  const transactions = transactionsData as Transaction[];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Page Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <span className="ey-badge">Audited Ledger Data</span>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              • {transactions.length} Verified Entries
            </span>
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#ffffff", letterSpacing: "-0.01em" }}>
            General Ledger & Classification Audit
          </h2>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px", maxWidth: "700px", lineHeight: "1.5" }}>
            Interactive transaction registry featuring per-row classification auditing, dynamic search filtering, category breakdown and real-time CSV export.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "8px 14px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            fontSize: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <ShieldCheck size={15} color="var(--positive)" />
            <span style={{ color: "var(--text-secondary)" }}>SHA-1 Deduplicated</span>
          </div>
          <span style={{ color: "var(--border-strong)" }}>|</span>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <FileSpreadsheet size={15} color="var(--accent-cyan)" />
            <span style={{ color: "var(--text-secondary)" }}>ISO-8601 Standardized</span>
          </div>
        </div>
      </div>

      {/* Interactive Table with Search, Filter and CSV Export */}
      <TransactionTable initialTransactions={transactions} />
    </div>
  );
}
