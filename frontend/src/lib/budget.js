// Spending figures are always derived from the user's own transactions.
export function thisMonthSpending(transactions) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return transactions.filter(
    (t) => t.is_spending !== false && !t.is_internal_transfer && String(t.date).startsWith(month)
  );
}

export const sumAmounts = (transactions) =>
  transactions.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

export function withSpent(categories, transactions) {
  const spending = thisMonthSpending(transactions);
  return categories.map((c) => ({ ...c, spent: sumAmounts(spending.filter((t) => t.category === c.name)) }));
}
