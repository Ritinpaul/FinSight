"use client";

import { useState, useMemo } from "react";
import { Transaction, FilterState } from "@/lib/types";
import { formatCurrency, formatDate, getCategoryMeta } from "@/lib/categories";
import { filterTransactions } from "@/lib/analytics";
import {
  Search,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface TransactionTableProps {
  initialTransactions: Transaction[];
}

export function TransactionTable({ initialTransactions }: TransactionTableProps) {
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    category: "all",
    type: "all",
    dateRange: "all",
    sortBy: "date-desc",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Filter and sort transactions
  const filteredData = useMemo(() => {
    return filterTransactions(initialTransactions, filters);
  }, [initialTransactions, filters]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  // Reset pagination when filters change
  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: "",
      category: "all",
      type: "all",
      dateRange: "all",
      sortBy: "date-desc",
    });
    setCurrentPage(1);
  };

  // Real CSV export
  const handleExportCSV = () => {
    if (filteredData.length === 0) return;

    const headers = [
      "txn_id",
      "txn_date",
      "amount",
      "currency",
      "merchant",
      "description",
      "account_id",
      "category_final",
      "classification_source",
    ];

    const rows = filteredData.map((t) => [
      t.txn_id,
      t.txn_date,
      t.amount.toFixed(2),
      t.currency,
      `"${t.merchant.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.account_id,
      t.category_final,
      t.classification_source,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `finsight_transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Filter and Control Bar */}
      <div
        className="card"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          padding: "16px 20px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          {/* Search bar */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: "260px" }}>
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search by merchant, description, or account ID..."
              className="input-field"
              style={{ width: "100%", maxWidth: "440px" }}
              value={filters.searchQuery}
              onChange={(e) => handleFilterChange({ searchQuery: e.target.value })}
            />
          </div>

          {/* Quick Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {(filters.searchQuery || filters.category !== "all" || filters.type !== "all" || filters.dateRange !== "all") && (
              <button
                onClick={handleResetFilters}
                className="btn btn-secondary"
                style={{ fontSize: "12px", padding: "6px 12px" }}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            )}

            <button
              onClick={handleExportCSV}
              className="btn btn-primary"
              style={{ fontSize: "12px", padding: "6px 14px" }}
              title="Download filtered transactions as CSV"
            >
              <Download size={13} />
              <span>Export CSV ({filteredData.length})</span>
            </button>
          </div>
        </div>

        {/* Dropdowns & Segmented Controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "12px",
          }}
        >
          {/* Left: Category & Date Dropdowns */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {/* Category selector */}
            <select
              aria-label="Filter by spend category"
              className="input-field"
              value={filters.category}
              onChange={(e) => handleFilterChange({ category: e.target.value })}
              style={{ cursor: "pointer" }}
            >
              <option value="all">All Categories</option>
              <option value="software">Software & SaaS</option>
              <option value="payroll">Payroll & Compensation</option>
              <option value="rent">Facilities & Rent</option>
              <option value="marketing">Growth & Marketing</option>
              <option value="transport">Fleet & Logistics</option>
              <option value="utilities">Utilities & Telecom</option>
              <option value="bank_fees">Banking & Processing</option>
              <option value="office">Office Supplies</option>
              <option value="tax">Tax Remittance</option>
              <option value="income">Client Revenue</option>
              <option value="other_expense">Miscellaneous</option>
            </select>

            {/* Date range selector */}
            <select
              aria-label="Filter by date range"
              className="input-field"
              value={filters.dateRange}
              onChange={(e) => handleFilterChange({ dateRange: e.target.value as any })}
              style={{ cursor: "pointer" }}
            >
              <option value="all">All Available Records</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="180d">Last 180 Days</option>
            </select>

            {/* Sort selector */}
            <select
              aria-label="Sort transactions"
              className="input-field"
              value={filters.sortBy}
              onChange={(e) => handleFilterChange({ sortBy: e.target.value as any })}
              style={{ cursor: "pointer" }}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

          {/* Right: Type Toggle Tabs */}
          <div
            style={{
              display: "flex",
              backgroundColor: "var(--bg-input)",
              padding: "3px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {(["all", "income", "expense"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => handleFilterChange({ type: tab })}
                style={{
                  padding: "5px 12px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontWeight: filters.type === tab ? "600" : "500",
                  color: filters.type === tab ? "#ffffff" : "var(--text-muted)",
                  backgroundColor: filters.type === tab ? "var(--bg-card-hover)" : "transparent",
                  transition: "all 0.15s ease",
                }}
              >
                {tab === "all" ? "All" : tab === "income" ? "Inflows" : "Outflows"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Ledger Table */}
      {paginatedData.length > 0 ? (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Txn ID</th>
                <th>Merchant</th>
                <th>Description</th>
                <th>Account</th>
                <th>Category</th>
                <th>Classification</th>
                <th style={{ textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((t) => {
                const isIncome = t.is_income || t.amount > 0;
                const meta = getCategoryMeta(t.category_final);

                return (
                  <tr key={t.txn_id}>
                    <td style={{ color: "var(--text-secondary)", fontSize: "12px" }}>
                      {formatDate(t.txn_date)}
                    </td>
                    <td>
                      <code style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                        {t.txn_id}
                      </code>
                    </td>
                    <td style={{ fontWeight: "600", color: "#ffffff" }}>
                      {t.merchant}
                    </td>
                    <td style={{ color: "var(--text-secondary)", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {t.description}
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: "11px",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          backgroundColor: "var(--bg-input)",
                          border: "1px solid var(--border-subtle)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {t.account_id}
                      </span>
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
      ) : (
        /* Empty State */
        <div
          className="card"
          style={{
            padding: "50px 20px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              backgroundColor: "var(--bg-secondary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)",
            }}
          >
            <Filter size={20} />
          </div>
          <div style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)" }}>
            No Matching Transactions Found
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", maxWidth: "400px" }}>
            No transactions matched your current search filters. Try clearing your query or resetting filters.
          </p>
          <button onClick={handleResetFilters} className="btn btn-secondary" style={{ marginTop: "6px" }}>
            <RotateCcw size={14} />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}

      {/* Pagination Footer */}
      {filteredData.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 4px",
            fontSize: "12px",
            color: "var(--text-muted)",
          }}
        >
          <div>
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} records
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="btn btn-secondary"
              style={{
                padding: "6px 10px",
                fontSize: "12px",
                opacity: currentPage === 1 ? 0.4 : 1,
                cursor: currentPage === 1 ? "not-allowed" : "pointer",
              }}
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>

            <span style={{ padding: "0 6px", fontWeight: "600", color: "var(--text-primary)" }}>
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="btn btn-secondary"
              style={{
                padding: "6px 10px",
                fontSize: "12px",
                opacity: currentPage === totalPages ? 0.4 : 1,
                cursor: currentPage === totalPages ? "not-allowed" : "pointer",
              }}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
