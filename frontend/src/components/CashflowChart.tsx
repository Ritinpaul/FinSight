"use client";

import { useState } from "react";
import { MonthlyCashflow } from "@/lib/types";
import { formatCurrency } from "@/lib/categories";
import { TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface CashflowChartProps {
  data: MonthlyCashflow[];
}

export function CashflowChart({ data }: CashflowChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
        No historical cashflow records available for the current filter.
      </div>
    );
  }

  // Find max value for scaling
  const maxVal = Math.max(...data.map((d) => Math.max(d.inflow, d.outflow)), 10000);
  const chartHeight = 220;

  const activeItem = activeIdx !== null ? data[activeIdx] : data[data.length - 1];

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Chart Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="card-title" style={{ marginBottom: 0 }}>Monthly Operating Cashflow</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", backgroundColor: "var(--bg-secondary)", padding: "2px 6px", borderRadius: "4px" }}>
              H1 Historical Trend
            </span>
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Comparative analysis of gross customer inflows against operating expenditures.
          </p>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "2px", backgroundColor: "var(--accent-blue)" }} />
            <span style={{ color: "var(--text-secondary)" }}>Inflows</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "2px", backgroundColor: "var(--negative)" }} />
            <span style={{ color: "var(--text-secondary)" }}>Outflows</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "10px", height: "2px", backgroundColor: "var(--positive)" }} />
            <span style={{ color: "var(--text-secondary)" }}>Net Delta</span>
          </div>
        </div>
      </div>

      {/* Active Month Inspection Pill */}
      {activeItem && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 16px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "rgba(16, 21, 34, 0.6)",
            border: "1px solid var(--border-subtle)",
            fontSize: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ color: "var(--text-muted)" }}>Inspecting:</span>
            <span style={{ fontWeight: "700", color: "var(--text-primary)" }}>{activeItem.monthLabel}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div>
              <span style={{ color: "var(--text-muted)" }}>Inflow: </span>
              <span style={{ color: "var(--accent-blue)", fontWeight: "600" }}>{formatCurrency(activeItem.inflow)}</span>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)" }}>Outflow: </span>
              <span style={{ color: "var(--negative)", fontWeight: "600" }}>{formatCurrency(-activeItem.outflow)}</span>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)" }}>Net Margin: </span>
              <span
                style={{
                  color: activeItem.net >= 0 ? "var(--positive)" : "var(--negative)",
                  fontWeight: "700",
                }}
              >
                {formatCurrency(activeItem.net)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SVG Bar & Trend Visualizer */}
      <div style={{ position: "relative", width: "100%", height: `${chartHeight + 40}px` }}>
        {/* Horizontal grid lines */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: `${chartHeight}px`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            pointerEvents: "none",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div style={{ borderTop: "1px dashed rgba(44, 56, 82, 0.4)", width: "100%" }} />
          <div style={{ borderTop: "1px dashed rgba(44, 56, 82, 0.4)", width: "100%" }} />
          <div style={{ borderTop: "1px dashed rgba(44, 56, 82, 0.4)", width: "100%" }} />
        </div>

        {/* Column Bars */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            height: `${chartHeight}px`,
            padding: "0 10px",
          }}
        >
          {data.map((item, idx) => {
            const inflowHeight = Math.max(6, (item.inflow / maxVal) * chartHeight);
            const outflowHeight = Math.max(6, (item.outflow / maxVal) * chartHeight);
            const isHovered = activeIdx === idx;

            return (
              <div
                key={item.monthKey}
                onMouseEnter={() => setActiveIdx(idx)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  height: "100%",
                  justifyContent: "flex-end",
                  cursor: "pointer",
                  padding: "0 8px",
                  borderRadius: "6px",
                  backgroundColor: isHovered ? "rgba(255, 255, 255, 0.03)" : "transparent",
                  transition: "background-color 0.15s ease",
                }}
              >
                {/* Bar pair: Inflow & Outflow */}
                <div style={{ display: "flex", alignItems: "flex-end", gap: "6px" }}>
                  {/* Inflow bar */}
                  <div
                    style={{
                      width: "18px",
                      height: `${inflowHeight}px`,
                      borderRadius: "3px 3px 0 0",
                      background: isHovered
                        ? "linear-gradient(180deg, #60a5fa, #3b82f6)"
                        : "linear-gradient(180deg, #3b82f6, #1d4ed8)",
                      boxShadow: isHovered ? "0 0 10px rgba(59, 130, 246, 0.4)" : "none",
                      transition: "all 0.2s ease",
                    }}
                  />
                  {/* Outflow bar */}
                  <div
                    style={{
                      width: "18px",
                      height: `${outflowHeight}px`,
                      borderRadius: "3px 3px 0 0",
                      background: isHovered
                        ? "linear-gradient(180deg, #fb7185, #f43f5e)"
                        : "linear-gradient(180deg, #f43f5e, #be123c)",
                      boxShadow: isHovered ? "0 0 10px rgba(244, 63, 94, 0.4)" : "none",
                      transition: "all 0.2s ease",
                    }}
                  />
                </div>

                {/* Month Label */}
                <div
                  style={{
                    marginTop: "12px",
                    fontSize: "12px",
                    fontWeight: isHovered ? "700" : "500",
                    color: isHovered ? "#ffffff" : "var(--text-muted)",
                    transition: "color 0.15s ease",
                  }}
                >
                  {item.monthLabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
