import { Transaction, KPISummary, MonthlyCashflow, CategoryBreakdown, MerchantSpend, FilterState } from "./types";
import { getCategoryMeta } from "./categories";

export function getKPISummary(transactions: Transaction[]): KPISummary {
  if (transactions.length === 0) {
    return {
      totalInflow: 0,
      totalOutflow: 0,
      netCashflow: 0,
      burnRateMonthly: 0,
      runwayMonths: 0,
      transactionCount: 0,
      ruleClassificationPct: 0,
      llmClassificationPct: 0,
      averageTransactionSize: 0,
      savingsRatioPct: 0,
    };
  }

  let totalInflow = 0;
  let totalOutflow = 0;
  let ruleCount = 0;
  let llmCount = 0;
  let totalAbsAmount = 0;

  for (const t of transactions) {
    totalAbsAmount += Math.abs(t.amount);
    if (t.is_income || t.amount > 0) {
      totalInflow += t.amount;
    } else {
      totalOutflow += Math.abs(t.amount);
    }

    if (t.classification_source === "rule" || t.classification_source === "deterministic") {
      ruleCount++;
    } else if (t.classification_source === "llm") {
      llmCount++;
    }
  }

  const netCashflow = totalInflow - totalOutflow;
  // Based on the 6-month observation window
  const monthsInDataset = 6;
  const burnRateMonthly = totalOutflow / monthsInDataset;
  const runwayMonths = burnRateMonthly > 0 ? (totalInflow * 0.9) / burnRateMonthly : 24.0;
  const savingsRatioPct = totalInflow > 0 ? (netCashflow / totalInflow) * 100 : 0;
  const ruleClassificationPct = (ruleCount / transactions.length) * 100;
  const llmClassificationPct = (llmCount / transactions.length) * 100;
  const averageTransactionSize = totalAbsAmount / transactions.length;

  return {
    totalInflow: Math.round(totalInflow * 100) / 100,
    totalOutflow: Math.round(totalOutflow * 100) / 100,
    netCashflow: Math.round(netCashflow * 100) / 100,
    burnRateMonthly: Math.round(burnRateMonthly * 100) / 100,
    runwayMonths: Math.round(runwayMonths * 10) / 10,
    transactionCount: transactions.length,
    ruleClassificationPct: Math.round(ruleClassificationPct * 10) / 10,
    llmClassificationPct: Math.round(llmClassificationPct * 10) / 10,
    averageTransactionSize: Math.round(averageTransactionSize * 100) / 100,
    savingsRatioPct: Math.round(savingsRatioPct * 10) / 10,
  };
}

export function getMonthlyCashflow(transactions: Transaction[]): MonthlyCashflow[] {
  const monthMap: Record<string, { inflow: number; outflow: number }> = {};

  for (const t of transactions) {
    const monthKey = t.txn_date.slice(0, 7); // e.g. "2026-03"
    if (!monthMap[monthKey]) {
      monthMap[monthKey] = { inflow: 0, outflow: 0 };
    }

    if (t.is_income || t.amount > 0) {
      monthMap[monthKey].inflow += t.amount;
    } else {
      monthMap[monthKey].outflow += Math.abs(t.amount);
    }
  }

  const sortedMonthKeys = Object.keys(monthMap).sort();

  return sortedMonthKeys.map((key) => {
    const [year, month] = key.split("-");
    const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const monthLabel = dateObj.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    const inflow = Math.round(monthMap[key].inflow * 100) / 100;
    const outflow = Math.round(monthMap[key].outflow * 100) / 100;
    const net = Math.round((inflow - outflow) * 100) / 100;

    return {
      monthKey: key,
      monthLabel,
      inflow,
      outflow,
      net,
    };
  });
}

export function getCategoryBreakdown(transactions: Transaction[]): CategoryBreakdown[] {
  const expenseTransactions = transactions.filter((t) => !t.is_income && t.amount < 0);
  const totalOutflow = expenseTransactions.reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const catMap: Record<string, { total: number; count: number }> = {};

  for (const t of expenseTransactions) {
    const cat = t.category_final || "other_expense";
    if (!catMap[cat]) {
      catMap[cat] = { total: 0, count: 0 };
    }
    catMap[cat].total += Math.abs(t.amount);
    catMap[cat].count += 1;
  }

  const categories = Object.keys(catMap).map((catKey) => {
    const meta = getCategoryMeta(catKey);
    const totalAmount = Math.round(catMap[catKey].total * 100) / 100;
    const count = catMap[catKey].count;
    const percentage = totalOutflow > 0 ? Math.round((totalAmount / totalOutflow) * 1000) / 10 : 0;
    const averageAmount = count > 0 ? Math.round((totalAmount / count) * 100) / 100 : 0;

    return {
      category: catKey,
      label: meta.label,
      totalAmount,
      percentage,
      count,
      averageAmount,
      color: meta.color,
      insight: meta.insight,
    };
  });

  return categories.sort((a, b) => b.totalAmount - a.totalAmount);
}

export function getTopMerchants(transactions: Transaction[], limit = 5): MerchantSpend[] {
  const expenseTransactions = transactions.filter((t) => !t.is_income && t.amount < 0);
  const merchantMap: Record<string, { total: number; count: number; category: string }> = {};

  for (const t of expenseTransactions) {
    if (!merchantMap[t.merchant]) {
      merchantMap[t.merchant] = { total: 0, count: 0, category: t.category_final };
    }
    merchantMap[t.merchant].total += Math.abs(t.amount);
    merchantMap[t.merchant].count += 1;
  }

  return Object.keys(merchantMap)
    .map((merchant) => ({
      merchant,
      totalAmount: Math.round(merchantMap[merchant].total * 100) / 100,
      category: merchantMap[merchant].category,
      count: merchantMap[merchant].count,
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, limit);
}

export function filterTransactions(
  transactions: Transaction[],
  filters: FilterState
): Transaction[] {
  let result = [...transactions];

  // 1. Search Query Filter
  if (filters.searchQuery.trim()) {
    const query = filters.searchQuery.toLowerCase().trim();
    result = result.filter(
      (t) =>
        t.merchant.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.account_id.toLowerCase().includes(query) ||
        t.category_final.toLowerCase().includes(query)
    );
  }

  // 2. Category Filter
  if (filters.category && filters.category !== "all") {
    result = result.filter(
      (t) => t.category_final.toLowerCase() === filters.category.toLowerCase()
    );
  }

  // 3. Type Filter
  if (filters.type === "income") {
    result = result.filter((t) => t.is_income || t.amount > 0);
  } else if (filters.type === "expense") {
    result = result.filter((t) => !t.is_income && t.amount < 0);
  }

  // 4. Date Range Filter
  if (filters.dateRange !== "all") {
    const days = filters.dateRange === "30d" ? 30 : filters.dateRange === "90d" ? 90 : 180;
    // Base latest date is 2026-04-20
    const cutoffDate = new Date(2026, 3, 20); // April 20, 2026
    cutoffDate.setDate(cutoffDate.getDate() - days);

    result = result.filter((t) => {
      const parts = t.txn_date.split("-");
      const txnDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      return txnDate >= cutoffDate;
    });
  }

  // 5. Sorting
  result.sort((a, b) => {
    switch (filters.sortBy) {
      case "date-asc":
        return a.txn_date.localeCompare(b.txn_date);
      case "amount-desc":
        return b.amount - a.amount;
      case "amount-asc":
        return a.amount - b.amount;
      case "date-desc":
      default:
        return b.txn_date.localeCompare(a.txn_date);
    }
  });

  return result;
}
