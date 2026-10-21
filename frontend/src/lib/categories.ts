export interface CategoryMetadata {
  token: string;
  label: string;
  color: string;
  bgSoft: string;
  description: string;
  insight: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryMetadata> = {
  software: {
    token: "software",
    label: "SaaS & Cloud Platforms",
    color: "#3b82f6",
    bgSoft: "rgba(59, 130, 246, 0.12)",
    description: "Cloud compute, dev infrastructure, SaaS licenses and collaborative tools",
    insight: "Fixed operational overhead with high predictability across billing cycles",
  },
  payroll: {
    token: "payroll",
    label: "Payroll & Compensation",
    color: "#8b5cf6",
    bgSoft: "rgba(139, 92, 246, 0.12)",
    description: "Staff salaries, contract technical talent, benefits and bonuses",
    insight: "Primary cash outflow driver; critical benchmark for runway forecasting",
  },
  rent: {
    token: "rent",
    label: "Facilities & Real Estate",
    color: "#06b6d4",
    bgSoft: "rgba(6, 182, 212, 0.12)",
    description: "Headquarters commercial lease, flexible workspaces and utilities",
    insight: "Long-term committed expenditure with quarterly review intervals",
  },
  marketing: {
    token: "marketing",
    label: "Growth & Acquisition",
    color: "#f59e0b",
    bgSoft: "rgba(245, 158, 11, 0.12)",
    description: "Digital search ads, social retargeting, content distribution and campaigns",
    insight: "Discretionary growth expenditure; variable with seasonality",
  },
  transport: {
    token: "transport",
    label: "Fleet & Logistics",
    color: "#10b981",
    bgSoft: "rgba(16, 185, 129, 0.12)",
    description: "Freight logistics, commercial fleet fuel, transit and deliveries",
    insight: "Directly linked to order fulfillment volume and travel schedules",
  },
  utilities: {
    token: "utilities",
    label: "Utilities & Telecommunications",
    color: "#64748b",
    bgSoft: "rgba(100, 116, 139, 0.14)",
    description: "Dedicated fiber internet, electrical grid power and municipal water",
    insight: "Essential baseline infrastructure with low month-over-month variance",
  },
  bank_fees: {
    token: "bank_fees",
    label: "Banking & Interchange",
    color: "#ec4899",
    bgSoft: "rgba(236, 72, 153, 0.12)",
    description: "Payment gateway interchange, merchant processing and wire transfers",
    insight: "Correlated directly with transaction settlement volumes",
  },
  office: {
    token: "office",
    label: "Office Supplies & Equipment",
    color: "#94a3b8",
    bgSoft: "rgba(148, 163, 184, 0.14)",
    description: "Stationery, ergonomic furniture, pantry snacks and small hardware",
    insight: "Classified via secondary heuristic / LLM fallback parser",
  },
  tax: {
    token: "tax",
    label: "Tax Remittance & Compliance",
    color: "#e11d48",
    bgSoft: "rgba(225, 29, 72, 0.12)",
    description: "Quarterly sales tax, municipal excise and corporate state filings",
    insight: "Periodic regulatory obligations requiring reserved escrow balances",
  },
  income: {
    token: "income",
    label: "Client Revenue & Inflows",
    color: "#10b981",
    bgSoft: "rgba(16, 185, 129, 0.12)",
    description: "Consulting milestone settlements, SaaS enterprise billing and retainers",
    insight: "Top-line liquidity source driving sustainable operating runway",
  },
  other_expense: {
    token: "other_expense",
    label: "Miscellaneous Expenses",
    color: "#64748b",
    bgSoft: "rgba(100, 116, 139, 0.12)",
    description: "Uncategorized or incidental operational expenditures",
    insight: "Candidate queue for rule expansion or LLM model refinement",
  },
};

export function getCategoryMeta(token: string): CategoryMetadata {
  return (
    CATEGORY_CONFIG[token.toLowerCase()] || {
      token,
      label: token.charAt(0).toUpperCase() + token.slice(1).replace("_", " "),
      color: "#94a3b8",
      bgSoft: "rgba(148, 163, 184, 0.14)",
      description: "Operational expenditure record",
      insight: "Standard expenditure category",
    }
  );
}

export function formatCurrency(amount: number): string {
  const isNeg = amount < 0;
  const absVal = Math.abs(amount);
  const formatted = absVal.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNeg ? "-" : ""}$${formatted}`;
}

export function formatDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const d = new Date(year, month, day);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
