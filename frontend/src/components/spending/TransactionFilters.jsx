import { Search } from "lucide-react";

export default function TransactionFilters({ budget, spendAccountOptions }) {
  const {
    setTxAccountFilter,
    setTxCategoryFilter,
    setTxSearch,
    txAccountFilter,
    txCategoryFilter,
    txSearch,
  } = budget;

  return (
    <div className="flex flex-wrap items-center gap-2 animate-fadeIn">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search transactions..."
          value={txSearch}
          onChange={(e) => setTxSearch(e.target.value)}
          className="bg-slate-950 border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 w-36 sm:w-48"
        />
      </div>

      <select
        value={txAccountFilter}
        onChange={(e) => setTxAccountFilter(e.target.value)}
        className="bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-teal-400"
      >
        <option value="all">All Spend Accounts</option>
        {spendAccountOptions.map((acct) => (
          <option key={acct} value={acct}>
            {acct}
          </option>
        ))}
      </select>

      <select
        value={txCategoryFilter}
        onChange={(e) => setTxCategoryFilter(e.target.value)}
        className="bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-teal-400"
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
        <option value="Other">Other</option>
      </select>
    </div>
  );
}
