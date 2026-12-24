import {
  Calculator,
  CreditCard,
  Layers,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { sumAmounts, thisMonthSpending } from "../../lib/budget";
import SpendingSummaryCards from "./SpendingSummaryCards";
import TransactionsDrawer from "./TransactionsDrawer";
import BudgetDrawer from "./BudgetDrawer";
import EditBudgetModal from "../budget/EditBudgetModal";
import IncomeModal from "../budget/IncomeModal";
import SpendingBreakdownModal from "../budget/SpendingBreakdownModal";
import AddTransactionModal from "../budget/AddTransactionModal";
import AutoBuildModal from "../budget/AutoBuildModal";
import AddCategoryModal from "../budget/AddCategoryModal";

export default function SpendingBudgetWidget({ budget, totalMin }) {
  const {
    showAddCategoryModal,
    autoBuildResult,
    categories,
    dashSpendDrawer,
    handleOpenAutoBuildModal,
    setDashSpendDrawer,
    setShowAddTxModal,
    setTxAccountFilter,
    setTxCategoryFilter,
    setTxSearch,
    showAddTxModal,
    showAutoBuildModal,
    showEditBudgetModal,
    showIncomeModal,
    showSpentBreakdownModal,
    toggleDashSpendDrawer,
    transactions,
    txAccountFilter,
    txCategoryFilter,
    txSearch,
  } = budget;

  const livingTxns = thisMonthSpending(transactions);
  const totalSpent = sumAmounts(livingTxns);
  const totalBudget = categories.reduce((s, e) => s + (parseFloat(e.budget) || 0), 0);
  const budgetRemaining = totalBudget - totalSpent;
  const budgetPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const filteredTransactions = transactions.filter((tx) => {
    if (txAccountFilter !== "all" && tx.account_name !== txAccountFilter) return false;
    if (txCategoryFilter !== "all" && tx.category !== txCategoryFilter) return false;
    if (txSearch.trim()) {
      const q = txSearch.toLowerCase();
      const matchName = tx.name?.toLowerCase().includes(q);
      const matchAcct = tx.account_name?.toLowerCase().includes(q);
      const matchCat = tx.category?.toLowerCase().includes(q);
      if (!matchName && !matchAcct && !matchCat) return false;
    }
    return true;
  });

  const spendAccountOptions = Array.from(new Set(transactions.map((t) => t.account_name).filter(Boolean)));

  return (
    <div className="glass rounded-2xl p-6 mb-10 border border-teal-500/20 relative" data-testid="card-spend-budget-planner">
      {/* Header: Monthly Spending Tracker & Budget */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-semibold text-white">Monthly Spending Tracker &amp; Budget</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Track your income, actual monthly spending, and budget limits from the transactions you record.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setShowAddTxModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-md shadow-teal-600/25 flex items-center gap-1.5 transition active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Transaction
          </button>
          <button
            type="button"
            onClick={() => handleOpenAutoBuildModal("balanced")}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold border border-white/10 flex items-center gap-1.5 transition"
            title="Ask website to build a budget for your debt payoff plan"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            Auto-Build for Debt
          </button>
        </div>
      </div>

      {/* 3 Core Metric Cards Requested by User (All Fully Reactive & Click-to-Edit) */}
      <SpendingSummaryCards budget={budget} budgetPct={budgetPct} budgetRemaining={budgetRemaining} livingTxns={livingTxns} totalBudget={totalBudget} totalSpent={totalSpent} />

      {/* Sub-view Switcher & Toolbar (Click to Open / Close On Demand) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 mb-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleDashSpendDrawer("transactions")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              dashSpendDrawer === "transactions"
                ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-white/10"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Transactions</span>
            <span className="text-[10px] text-slate-500 font-mono">
              {dashSpendDrawer === "transactions" ? "▲ Close" : "▼ Open"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => toggleDashSpendDrawer("budget")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              dashSpendDrawer === "budget"
                ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-white/10"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Budget</span>
            <span className="text-[10px] text-slate-500 font-mono">
              {dashSpendDrawer === "budget" ? "▲ Close" : "▼ Open"}
            </span>
          </button>
          {dashSpendDrawer && (
            <button
              type="button"
              onClick={() => setDashSpendDrawer(null)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 border border-transparent transition"
            >
              ▲ Close
            </button>
          )}
        </div>

        {dashSpendDrawer === "transactions" && (
          <div className="flex flex-wrap items-center gap-2 animate-fadeIn">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                className="bg-slate-950 border border-white/10 rounded-lg pl-8 pr-2.5 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 w-36 sm:w-44"
              />
            </div>

            {/* Account Filter */}
            <select
              value={txAccountFilter}
              onChange={(e) => setTxAccountFilter(e.target.value)}
              className="bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-teal-400"
            >
              <option value="all">All Spend Accounts</option>
              {spendAccountOptions.map((acct) => (
                <option key={acct} value={acct}>
                  {acct}
                </option>
              ))}
            </select>

            {/* Category Filter */}
            <select
              value={txCategoryFilter}
              onChange={(e) => setTxCategoryFilter(e.target.value)}
              className="bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-teal-400"
            >
              <option value="all">All Categories</option>
              <option value="Utilities">Utilities</option>
              <option value="Food & Dining">Food & Dining</option>
              <option value="Shopping">Shopping</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Groceries">Groceries</option>
              <option value="Transportation">Transportation</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Subscriptions">Subscriptions</option>
              <option value="Housing">Housing</option>
              <option value="Debt Transfer (Excluded)">Debt Transfers</option>
            </select>
          </div>
        )}
      </div>

      {/* SECTION 1: LIST VIEW OF EACH TRANSACTION (CLICK TO OPEN ON DEMAND) */}
      {dashSpendDrawer === "transactions" && (
        <TransactionsDrawer budget={budget} filteredTransactions={filteredTransactions} />
      )}

      {/* SECTION 2: CATEGORY BUDGET TARGETS GRID (CLICK TO OPEN ON DEMAND) */}
      {dashSpendDrawer === "budget" && (
        <BudgetDrawer budget={budget} />
      )}

      {/* Modal: Edit Monthly Budget (Reactive) */}
      {showEditBudgetModal && (
        <EditBudgetModal budget={budget} totalMin={totalMin} />
      )}

      {/* Modal: Edit Monthly Income (Reactive) */}
      {showIncomeModal && (
        <IncomeModal budget={budget} netPayNote="Net pay after taxes and 401(k) deductions." />
      )}

      {/* Modal: Monthly Spending Breakdown (Reactive) */}
      {showSpentBreakdownModal && (
        <SpendingBreakdownModal budget={budget} livingTxns={livingTxns} spendAccountOptions={spendAccountOptions} totalSpent={totalSpent} />
      )}

      {/* Modal: Add Transaction */}
      {showAddTxModal && (
        <AddTransactionModal budget={budget} nameLabel="Merchant / Store / Description" />
      )}

      {/* Modal: Auto-Build Budget for Debt Strategy */}
      {showAutoBuildModal && autoBuildResult && (
        <AutoBuildModal budget={budget} />
      )}

      {showAddCategoryModal && (
        <AddCategoryModal budget={budget} />
      )}
    </div>
  );
}
