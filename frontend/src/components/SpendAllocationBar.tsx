"use client";

import { useState } from "react";
import { CategoryBreakdown } from "@/lib/types";
import { formatCurrency } from "@/lib/categories";
import { PieChart, ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface SpendAllocationBarProps {
  categories: CategoryBreakdown[];
  compact?: boolean;
}

export function SpendAllocationBar({ categories, compact = false }: SpendAllocationBarProps) {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  if (categories.length === 0) {
    return null;
  }

  const activeCategory =
    categories.find((c) => c.category === selectedCat) || categories[0];

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="card-title" style={{ marginBottom: 0 }}>Operating Spend Allocation</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", backgroundColor: "var(--bg-secondary)", padding: "2px 6px", borderRadius: "4px" }}>
              Budget Distribution
            </span>
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Relative expenditure weight across validated operational cost centers.
          </p>
        </div>

        {!compact && (
          <Link
            href="/categories"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "12px",
              color: "var(--accent-blue)",
              fontWeight: "600",
            }}
          >
            <span>Full Analysis</span>
            <ArrowUpRight size={14} />
          </Link>
        )}
      </div>

      {/* Visual Stacked Progress Bar */}
      <div
        style={{
          display: "flex",
          height: "16px",
          borderRadius: "6px",
          overflow: "hidden",
          backgroundColor: "var(--bg-secondary)",
          gap: "2px",
          cursor: "pointer",
        }}
      >
        {categories.map((cat) => {
          const isSelected = selectedCat === cat.category;
          return (
            <div
              key={cat.category}
              onClick={() => setSelectedCat(cat.category)}
              title={`${cat.label}: ${cat.percentage}% (${formatCurrency(-cat.totalAmount)})`}
              style={{
                width: `${cat.percentage}%`,
                backgroundColor: cat.color,
                opacity: selectedCat && !isSelected ? 0.35 : 1,
                boxShadow: isSelected ? `0 0 10px ${cat.color}` : "none",
                transition: "all 0.2s ease",
              }}
            />
          );
        })}
      </div>

      {/* Selected Category Feature Highlight */}
      {activeCategory && (
        <div
          style={{
            padding: "14px 18px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "rgba(16, 21, 34, 0.6)",
            border: `1px solid ${activeCategory.color}33`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "3px",
                backgroundColor: activeCategory.color,
              }}
            />
            <div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#ffffff" }}>
                {activeCategory.label}
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                {activeCategory.insight}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Total Spend</div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
                {formatCurrency(-activeCategory.totalAmount)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Budget Share</div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: activeCategory.color }}>
                {activeCategory.percentage}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Volume</div>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
                {activeCategory.count} txns
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Pills Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "10px",
        }}
      >
        {categories.slice(0, compact ? 4 : 6).map((cat) => {
          const isSelected = selectedCat === cat.category;
          return (
            <button
              key={cat.category}
              onClick={() => setSelectedCat(cat.category)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 12px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: isSelected ? "var(--bg-card-hover)" : "var(--bg-input)",
                border: isSelected ? `1px solid ${cat.color}` : "1px solid var(--border-subtle)",
                textAlign: "left",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: cat.color,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {cat.label}
                </span>
              </div>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--text-primary)", flexShrink: 0 }}>
                {cat.percentage}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
