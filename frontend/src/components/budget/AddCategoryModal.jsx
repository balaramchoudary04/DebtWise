import { X } from "lucide-react";

export default function AddCategoryModal({ budget }) {
  const {
    handleCreateCategory,
    newCatBudget,
    newCatName,
    setNewCatBudget,
    setNewCatName,
    setShowAddCategoryModal,
  } = budget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-md border border-white/15 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <h3 className="font-display text-base font-semibold text-white">Add Custom Category</h3>
          <button
            type="button"
            onClick={() => setShowAddCategoryModal(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-medium">Category Name</label>
            <input
              type="text"
              placeholder="e.g. Pet Care, Hobbies, Gym"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-teal-400"
              required
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-medium">Monthly Budget Limit ($)</label>
            <input
              type="number"
              placeholder="100.00"
              value={newCatBudget}
              onChange={(e) => setNewCatBudget(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-teal-400"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowAddCategoryModal(false)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold shadow-md shadow-teal-600/25"
            >
              Add Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
