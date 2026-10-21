export interface Transaction {
  txn_id: string;
  txn_date: string;
  amount: number;
  currency: string;
  merchant: string;
  description: string;
  account_id: string;
  category_rule: string | null;
  category_llm: string | null;
  category_final: string;
  is_income: boolean;
  classification_source: "rule" | "llm" | "deterministic";
}

export interface KPISummary {
  totalInflow: number;
  totalOutflow: number;
  netCashflow: number;
  burnRateMonthly: number;
  runwayMonths: number;
  transactionCount: number;
  ruleClassificationPct: number;
  llmClassificationPct: number;
  averageTransactionSize: number;
  savingsRatioPct: number;
}

export interface MonthlyCashflow {
  monthKey: string;
  monthLabel: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface CategoryBreakdown {
  category: string;
  label: string;
  totalAmount: number;
  percentage: number;
  count: number;
  averageAmount: number;
  color: string;
  insight: string;
}

export interface MerchantSpend {
  merchant: string;
  totalAmount: number;
  category: string;
  count: number;
}

export interface FilterState {
  searchQuery: string;
  category: string;
  type: "all" | "income" | "expense";
  dateRange: "all" | "30d" | "90d" | "180d";
  sortBy: "date-desc" | "date-asc" | "amount-desc" | "amount-asc";
}
