import { sumAmounts, thisMonthSpending } from "../../lib/budget";
import { fmtMoney } from "../../lib/api";

export default function ProgressGlanceWidget({ avalanche, budget, navigate, totalDebt, totalMin }) {
  const {
    budgetIncome,
    categories,
    paidDown,
    transactions,
  } = budget;

  const totalSpent = sumAmounts(thisMonthSpending(transactions));
  const totalBudget = categories.reduce((s, c) => s + (parseFloat(c.budget) || 0), 0);
  const startingDebt = totalDebt + paidDown;
  const overBudget = categories.filter((c) => c.budget > 0 && c.spent > c.budget);
  const cards = [
    {
      id: "debt",
      title: "Debt Payment Progress",
      value: fmtMoney(totalDebt),
      pct: startingDebt > 0 ? (paidDown / startingDebt) * 100 : 0,
      note: paidDown > 0 ? `${fmtMoney(paidDown)} paid off so far` : "Mark payments as paid to track progress",
      detail: avalanche?.months ? `Debt-free in about ${avalanche.months} months` : `Minimums ${fmtMoney(totalMin)}/mo`,
      action: "Open Debt Planner",
      to: "/debts",
    },
    {
      id: "spending",
      title: "Spending This Month",
      value: fmtMoney(totalSpent),
      pct: budgetIncome > 0 ? (totalSpent / budgetIncome) * 100 : 0,
      note: budgetIncome > 0 ? `of ${fmtMoney(budgetIncome)} income` : "Add your income to compare",
      detail: totalSpent > 0 ? `${fmtMoney(totalSpent / new Date().getDate())} a day on average` : "No transactions this month",
      action: "View Spending & Transactions",
      to: "/spending?tab=transactions",
    },
    {
      id: "budget",
      title: "Budget Tracking",
      value: fmtMoney(totalBudget),
      pct: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
      note: totalBudget > 0 ? `${fmtMoney(totalBudget - totalSpent)} remaining` : "No budget limits set yet",
      detail: overBudget.length ? `Over limit: ${overBudget.map((c) => c.name).join(", ")}` : "No categories over limit",
      action: "Adjust Monthly Budget",
      to: "/spending?action=edit-budget",
    },
  ];

  return (
    <div className="glass rounded-2xl p-6 sm:p-7 mb-10 animate-fade-up" data-testid="card-overall-progress">
      <h3 className="font-display text-2xl font-semibold text-white tracking-tight">Overall Progress Glance</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
        {cards.map((card) => (
          <div key={card.id} className="glass rounded-2xl p-5 flex flex-col" data-testid={`card-glance-${card.id}`}>
            <span className="text-xs text-slate-400">{card.title}</span>
            <span className="font-display text-2xl font-bold text-white mt-1">{card.value}</span>
            <span className="text-[11px] text-slate-400 mt-0.5">{card.note}</span>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-3">
              <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.min(100, Math.max(0, card.pct))}%` }} />
            </div>
            <span className="text-xs text-slate-300 mt-3 flex-1">{card.detail}</span>
            <button
              type="button"
              onClick={() => navigate(card.to)}
              className="mt-4 w-full py-2 px-3 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 text-xs font-semibold"
            >
              {card.action}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
