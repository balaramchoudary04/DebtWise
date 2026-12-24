import { useEffect, useState } from "react";
import { toast } from "sonner";
import { withSpent } from "../../lib/budget";
import { api } from "../../lib/api";

export default function useSpendingPage({ location }) {
  // State: Budget & Income
  const [budgetIncome, setBudgetIncome] = useState(0);
  const [budgetPayFrequency, setBudgetPayFrequency] = useState("monthly");
  const [budgetMode, setBudgetMode] = useState("custom"); // "custom" | "auto_debt"
  const [totalMin, setTotalMin] = useState(0);

  // Categories State
  const [savedCategories, setCategories] = useState([]);

  // Transactions State
  const [transactions, setTransactions] = useState([]);
  const categories = withSpent(savedCategories, transactions);

  // Filters & Tabs
  const [txSearch, setTxSearch] = useState("");
  const [txAccountFilter, setTxAccountFilter] = useState("all");
  const [txCategoryFilter, setTxCategoryFilter] = useState("all");
  const [sbSpendDrawer, setSbSpendDrawer] = useState(null); // null (closed by default) | "transactions" | "budget"

  // Reactive Modals State
  const [autoIntensity, setAutoIntensity] = useState("balanced");
  const [showAutoBuildModal, setShowAutoBuildModal] = useState(false);
  const [autoBuildResult, setAutoBuildResult] = useState(null);
  const [showEditBudgetModal, setShowEditBudgetModal] = useState(false);
  const [draftCategories, setDraftCategories] = useState([]);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [tempIncomeVal, setTempIncomeVal] = useState("");
  const [tempPayFreq, setTempPayFreq] = useState("monthly");
  const [showSpentBreakdownModal, setShowSpentBreakdownModal] = useState(false);
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [newTxName, setNewTxName] = useState("");
  const [newTxAmount, setNewTxAmount] = useState("");
  const [newTxAccount, setNewTxAccount] = useState("Checking");
  const [newTxCategory, setNewTxCategory] = useState("Food & Dining");
  const [newTxDate, setNewTxDate] = useState(new Date().toISOString().split("T")[0]);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatBudget, setNewCatBudget] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/user/budget-planner").catch(() => null),
      api.get("/transactions").catch(() => null),
      api.get("/debts").catch(() => null),
    ]).then(([bRes, tRes, dRes]) => {
      if (bRes?.data) {
        if (bRes.data.monthly_income) setBudgetIncome(bRes.data.monthly_income);
        if (bRes.data.pay_frequency) setBudgetPayFrequency(bRes.data.pay_frequency);
        if (bRes.data.budget_mode) setBudgetMode(bRes.data.budget_mode);
        if (bRes.data.categories?.length) setCategories(bRes.data.categories);
      }
      if (Array.isArray(tRes?.data)) {
        setTransactions(tRes.data);
      }
      if (dRes?.data?.length) {
        const sumMins = dRes.data.reduce((s, d) => s + (parseFloat(d.min_payment) || 0), 0);
        setTotalMin(sumMins);
      }
    });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("action") === "edit-budget") {
      setDraftCategories(categories.map((c) => ({ ...c })));
      setShowEditBudgetModal(true);
    }
    if (params.get("tab") === "transactions") {
      setSbSpendDrawer("transactions");
      setTimeout(() => {
        const el = document.getElementById("spending-tx-list-table");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } else if (params.get("tab") === "budget") {
      setSbSpendDrawer("budget");
      setTimeout(() => {
        const el = document.getElementById("spending-budget-categories-grid");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [location.search, savedCategories]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (new URLSearchParams(location.search).get("action") === "add") setShowAddTxModal(true);
  }, [location.search]);

  const saveBudgetSettings = (updatedBudget) => {
    api.put("/user/budget-planner", updatedBudget).catch(() => {});
  };

  const handleOpenBudgetEditor = () => {
    setDraftCategories(categories.map((c) => ({ ...c })));
    setShowEditBudgetModal(true);
  };

  const handleUpdateDraftCategoryBudget = (catId, newBudget) => {
    const num = Math.max(0, parseFloat(newBudget) || 0);
    setDraftCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, budget: num, auto_recommended: false } : c))
    );
  };

  const handleDraftMatchSpend = () => {
    setDraftCategories((prev) =>
      prev.map((c) => {
        const spent = parseFloat(c.spent) || 0;
        if (!spent) return c;
        const rounded = Math.round((spent * 1.10) / 10) * 10;
        return { ...c, budget: rounded, auto_recommended: false };
      })
    );
    toast.info("Adjusted category budgets to match actual spending + 10% buffer.");
  };

  const handleDraftAutoBalanceDebt = () => {
    const trimRatio = 0.30;
    setDraftCategories((prev) =>
      prev.map((cat) => {
        const flexible = ["dining", "shopping", "entertainment", "subscriptions", "groceries", "transportation"].includes(cat.id);
        if (flexible) {
          const spent = parseFloat(cat.spent) || 0;
          if (!spent) return cat;
          const cut = Math.round(spent * 0.4 * trimRatio);
          return { ...cat, budget: Math.max(40, Math.round(spent - cut)), auto_recommended: true };
        }
        return cat;
      })
    );
    toast.info("Applied debt-optimized budget targets across categories.");
  };

  const handleSaveDraftBudget = () => {
    setCategories(draftCategories);
    setBudgetMode("custom");
    const newTotal = draftCategories.reduce((s, c) => s + (parseFloat(c.budget) || 0), 0);
    saveBudgetSettings({
      monthly_income: budgetIncome,
      pay_frequency: budgetPayFrequency,
      budget_mode: "custom",
      categories: draftCategories,
      total_budget: newTotal,
    });
    setShowEditBudgetModal(false);
    toast.success(`Assigned monthly budget updated to $${newTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}!`);
  };

  const handleOpenIncomeModal = () => {
    setTempIncomeVal(String(budgetIncome));
    setTempPayFreq(budgetPayFrequency);
    setShowIncomeModal(true);
  };

  const handleSaveIncomeModal = () => {
    const val = parseFloat(tempIncomeVal);
    if (isNaN(val) || val <= 0) {
      toast.error("Please enter a valid monthly income.");
      return;
    }
    setBudgetIncome(val);
    setBudgetPayFrequency(tempPayFreq);
    saveBudgetSettings({
      monthly_income: val,
      pay_frequency: tempPayFreq,
      budget_mode: budgetMode,
      categories: categories,
      total_budget: categories.reduce((s, c) => s + (parseFloat(c.budget) || 0), 0),
    });
    setShowIncomeModal(false);
    toast.success(`Monthly income updated to $${val.toLocaleString()} (${tempPayFreq}).`);
  };

  const handleViewAllTransactionsFromModal = (accountFilter = "all") => {
    setShowSpentBreakdownModal(false);
    setSbSpendDrawer("transactions");
    setTxSearch("");
    setTxAccountFilter(accountFilter);
    setTxCategoryFilter("all");
    setTimeout(() => {
      const el = document.getElementById("spending-tx-list-table");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.add("ring-2", "ring-teal-400", "rounded-2xl", "transition-all", "duration-700");
        setTimeout(() => el.classList.remove("ring-2", "ring-teal-400"), 2200);
      }
    }, 150);
    toast.success(
      accountFilter === "all"
        ? `Viewing all ${transactions.length} transactions across connected accounts.`
        : `Filtered to ${accountFilter} transactions.`
    );
  };

  const toggleSbSpendDrawer = (target) => {
    setSbSpendDrawer((prev) => {
      const next = prev === target ? null : target;
      if (next) {
        const elementId = next === "budget" ? "spending-budget-categories-grid" : "spending-tx-list-table";
        setTimeout(() => {
          const el = document.getElementById(elementId);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }, 50);
      }
      return next;
    });
  };

  const handleUpdateTxCategory = (txId, newCategory) => {
    const isTransfer = newCategory === "Debt Transfer (Excluded)";
    api.put(`/transactions/${txId}/category`, { category: newCategory }).catch(() => {});
    setTransactions((prev) =>
      prev.map((t) =>
        t.transaction_id === txId
          ? { ...t, category: newCategory, is_spending: !isTransfer, is_internal_transfer: isTransfer }
          : t
      )
    );
    toast.success(`Reassigned category to "${newCategory}"`);
  };

  const handleCreateTransaction = (e) => {
    e.preventDefault();
    if (!newTxName.trim()) {
      toast.error("Please enter a merchant or transaction name.");
      return;
    }
    const amt = parseFloat(newTxAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    const isTransfer = newTxCategory === "Debt Transfer (Excluded)";
    const newTx = {
      transaction_id: `tx-${Date.now()}`,
      name: newTxName.trim(),
      amount: amt,
      account_name: newTxAccount,
      category: newTxCategory,
      date: newTxDate || new Date().toISOString().split("T")[0],
      is_spending: !isTransfer,
      is_internal_transfer: isTransfer,
    };
    api.post("/transactions", newTx).catch(() => {});
    setTransactions((prev) => [newTx, ...prev]);
    setShowAddTxModal(false);
    setNewTxName("");
    setNewTxAmount("");
    toast.success(`Added transaction under "${newTxCategory}"!`);
  };

  const handleDeleteTransaction = (txId) => {
    api.delete(`/transactions/${txId}`).catch(() => {});
    setTransactions((prev) => prev.filter((t) => t.transaction_id !== txId));
    toast.info("Transaction deleted.");
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error("Please enter a category name.");
      return;
    }
    const budgetVal = parseFloat(newCatBudget) || 0;
    const newCat = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      spent: 0,
      budget: budgetVal,
      icon: "DollarSign",
      auto_recommended: false,
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    setDraftCategories((prev) => [...prev, newCat]);
    saveBudgetSettings({
      monthly_income: budgetIncome,
      pay_frequency: budgetPayFrequency,
      budget_mode: "custom",
      categories: updated,
      total_budget: updated.reduce((s, c) => s + (parseFloat(c.budget) || 0), 0),
    });
    setShowAddCategoryModal(false);
    setNewCatName("");
    setNewCatBudget("");
    toast.success(`Added category "${newCat.name}"!`);
  };

  const handleOpenAutoBuildModal = async (intensity = "balanced") => {
    setAutoIntensity(intensity);
    try {
      const res = await api.post("/user/budget-planner/auto-build", { strategy_intensity: intensity });
      if (res.data) {
        setAutoBuildResult(res.data);
        setShowAutoBuildModal(true);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not build a budget right now.");
    }
  };

  const applyAutoBuiltBudget = () => {
    if (!autoBuildResult) return;
    setCategories(autoBuildResult.categories);
    setBudgetMode("auto_debt");
    setShowAutoBuildModal(false);
    saveBudgetSettings({
      monthly_income: budgetIncome,
      pay_frequency: budgetPayFrequency,
      budget_mode: "auto_debt",
      categories: autoBuildResult.categories,
      total_budget: autoBuildResult.categories.reduce((s, c) => s + (parseFloat(c.budget) || 0), 0),
    });
    toast.success(`✨ Debt-Optimized Budget applied (${autoBuildResult.intensity} strategy)!`);
  };

  return {
    autoIntensity,
    showAutoBuildModal,
    setShowAutoBuildModal,
    autoBuildResult,
    handleOpenAutoBuildModal,
    applyAutoBuiltBudget,
    budgetIncome,
    setBudgetIncome,
    budgetPayFrequency,
    setBudgetPayFrequency,
    budgetMode,
    setBudgetMode,
    totalMin,
    setTotalMin,
    savedCategories,
    setCategories,
    transactions,
    setTransactions,
    categories,
    txSearch,
    setTxSearch,
    txAccountFilter,
    setTxAccountFilter,
    txCategoryFilter,
    setTxCategoryFilter,
    sbSpendDrawer,
    setSbSpendDrawer,
    showEditBudgetModal,
    setShowEditBudgetModal,
    draftCategories,
    setDraftCategories,
    showIncomeModal,
    setShowIncomeModal,
    tempIncomeVal,
    setTempIncomeVal,
    tempPayFreq,
    setTempPayFreq,
    showSpentBreakdownModal,
    setShowSpentBreakdownModal,
    showAddTxModal,
    setShowAddTxModal,
    newTxName,
    setNewTxName,
    newTxAmount,
    setNewTxAmount,
    newTxAccount,
    setNewTxAccount,
    newTxCategory,
    setNewTxCategory,
    newTxDate,
    setNewTxDate,
    showAddCategoryModal,
    setShowAddCategoryModal,
    newCatName,
    setNewCatName,
    newCatBudget,
    setNewCatBudget,
    saveBudgetSettings,
    handleOpenBudgetEditor,
    handleUpdateDraftCategoryBudget,
    handleDraftMatchSpend,
    handleDraftAutoBalanceDebt,
    handleSaveDraftBudget,
    handleOpenIncomeModal,
    handleSaveIncomeModal,
    handleViewAllTransactionsFromModal,
    toggleSbSpendDrawer,
    handleUpdateTxCategory,
    handleCreateTransaction,
    handleDeleteTransaction,
    handleCreateCategory,
  };
}
