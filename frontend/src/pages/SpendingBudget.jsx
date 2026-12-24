import { useLocation, useNavigate } from "react-router-dom";
import useSpendingPage from "../components/spending/useSpendingPage";
import { sumAmounts, thisMonthSpending } from "../lib/budget";
import PageHeader from "../components/spending/PageHeader";
import SummaryCards from "../components/spending/SummaryCards";
import SurplusStrip from "../components/spending/SurplusStrip";
import SpendingWorkArea from "../components/spending/SpendingWorkArea";
import EditBudgetModal from "../components/budget/EditBudgetModal";
import IncomeModal from "../components/budget/IncomeModal";
import SpendingBreakdownModal from "../components/budget/SpendingBreakdownModal";
import AddTransactionModal from "../components/budget/AddTransactionModal";
import AutoBuildModal from "../components/budget/AutoBuildModal";
import AddCategoryModal from "../components/budget/AddCategoryModal";

export default function SpendingBudget() {
  const navigate = useNavigate();
  const location = useLocation();

  const budget = useSpendingPage({ location });
  const {
    autoBuildResult,
    showAutoBuildModal,
    budgetIncome,
    categories,
    showAddCategoryModal,
    showAddTxModal,
    showEditBudgetModal,
    showIncomeModal,
    showSpentBreakdownModal,
    totalMin,
    transactions,
    txAccountFilter,
    txCategoryFilter,
    txSearch,
  } = budget;
  // Calculations
  const livingTxns = thisMonthSpending(transactions);
  const totalSpent = sumAmounts(livingTxns);
  const totalBudget = categories.reduce((s, e) => s + (parseFloat(e.budget) || 0), 0);
  const budgetRemaining = totalBudget - totalSpent;
  const budgetPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const debtMinimums = totalMin;
  const safeDebtPayoffSurplus = Math.max(0, budgetIncome - totalSpent - debtMinimums);

  // Filtered Transactions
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
    <div className="space-y-8 animate-fadeIn pb-12" data-testid="page-spending-budget">
      {/* Header Banner */}
      <PageHeader budget={budget} />

      {/* 3 Core Metric Cards (All Fully Reactive & Click-to-Edit) */}
      <SummaryCards budget={budget} budgetPct={budgetPct} budgetRemaining={budgetRemaining} livingTxns={livingTxns} totalBudget={totalBudget} totalSpent={totalSpent} />

      {/* Debt Acceleration Strip */}
      <SurplusStrip budget={budget} debtMinimums={debtMinimums} navigate={navigate} safeDebtPayoffSurplus={safeDebtPayoffSurplus} totalSpent={totalSpent} />

      {/* Main Interactive Work Area: Transactions & Budget (Both Visible At All Times) */}
      <SpendingWorkArea budget={budget} filteredTransactions={filteredTransactions} spendAccountOptions={spendAccountOptions} />

      {/* ======================================================== */}
      {/* MODAL 1: EDIT MONTHLY BUDGET LIMITS (REACTIVE) */}
      {/* ======================================================== */}
      {showEditBudgetModal && (
        <EditBudgetModal budget={budget} totalMin={totalMin} />
      )}

      {/* ======================================================== */}
      {/* MODAL 2: EDIT MONTHLY INCOME (REACTIVE) */}
      {/* ======================================================== */}
      {showIncomeModal && (
        <IncomeModal budget={budget} />
      )}

      {/* ======================================================== */}
      {/* MODAL 3: SPENT BREAKDOWN (REACTIVE) */}
      {/* ======================================================== */}
      {showSpentBreakdownModal && (
        <SpendingBreakdownModal budget={budget} livingTxns={livingTxns} showTransferNote spendAccountOptions={spendAccountOptions} totalSpent={totalSpent} />
      )}

      {/* ======================================================== */}
      {/* MODAL 4: ADD TRANSACTION */}
      {/* ======================================================== */}
      {showAddTxModal && (
        <AddTransactionModal budget={budget} />
      )}

      {/* ======================================================== */}
      {/* MODAL 5: ADD CATEGORY */}
      {/* ======================================================== */}
      {showAddCategoryModal && (
        <AddCategoryModal budget={budget} />
      )}

      {showAutoBuildModal && autoBuildResult && (
        <AutoBuildModal budget={budget} />
      )}
    </div>
  );
}
