import { X } from "lucide-react";

export default function AddTransactionModal({ budget, nameLabel = "Merchant / Description" }) {
  const {
    handleCreateTransaction,
    newTxAccount,
    newTxAmount,
    newTxCategory,
    newTxDate,
    newTxName,
    setNewTxAccount,
    setNewTxAmount,
    setNewTxCategory,
    setNewTxDate,
    setNewTxName,
    setShowAddTxModal,
  } = budget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-md border border-white/15 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <h3 className="font-display text-base font-semibold text-white">Add New Transaction</h3>
          <button
            type="button"
            onClick={() => setShowAddTxModal(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreateTransaction} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-medium">{nameLabel}</label>
            <input
              type="text"
              placeholder="e.g. Whole Foods, Con Edison, Target"
              value={newTxName}
              onChange={(e) => setNewTxName(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-teal-400"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-medium">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                placeholder="45.50"
                value={newTxAmount}
                onChange={(e) => setNewTxAmount(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-teal-400"
                required
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-medium">Date</label>
              <input
                type="date"
                value={newTxDate}
                onChange={(e) => setNewTxDate(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-teal-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-medium">Spend Account</label>
            <select
              value={newTxAccount}
              onChange={(e) => setNewTxAccount(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-teal-400"
            >
              <option value="Checking">Checking</option>
              <option value="Credit card">Credit card</option>
              <option value="Cash">Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-medium">Assign Category</label>
            <select
              value={newTxCategory}
              onChange={(e) => setNewTxCategory(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-teal-400"
            >
              <option value="Utilities">⚡ Utilities</option>
              <option value="Food & Dining">🍽️ Food & Dining</option>
              <option value="Shopping">🛍️ Shopping</option>
              <option value="Entertainment">🎬 Entertainment</option>
              <option value="Groceries">🛒 Groceries</option>
              <option value="Transportation">🚗 Transportation</option>
              <option value="Healthcare">🩺 Healthcare</option>
              <option value="Subscriptions">📱 Subscriptions</option>
              <option value="Housing">🏠 Housing</option>
              <option value="Debt Transfer (Excluded)">🛡️ Debt Transfer (Excluded)</option>
              <option value="Other">💵 Other</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowAddTxModal(false)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold shadow-md shadow-teal-600/25"
            >
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
