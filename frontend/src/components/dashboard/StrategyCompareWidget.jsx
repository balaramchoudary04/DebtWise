import { STRATEGIES } from "../../lib/constants";
import { fmtMoney } from "../../lib/api";
import Stat from "./Stat";

export default function StrategyCompareWidget({ compare, navigate }) {
  return (
    <div className="glass rounded-2xl p-6" data-testid="card-strategy-compare">
      <div className="mb-6">
        <p className="text-label">Comparison</p>
        <h3 className="font-display text-lg font-medium mt-1">Strategies head-to-head</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STRATEGIES.filter((s) => s.key !== "custom").map((s) => {
          const r = compare?.strategies?.[s.key];
          return (
            <button
              key={s.key}
              onClick={() => navigate(`/strategies/${s.key}`)}
              className="text-left glass-subtle rounded-xl p-5 hover:bg-white/10 hover:border-white/20 border border-white/5 transition-all"
              data-testid={`compare-${s.key}`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }}
                />
                <span className="text-sm font-semibold">{s.label}</span>
              </div>
              <p className="text-xs text-slate-400 mb-4">{s.tagline}</p>
              <div className="space-y-2 border-t border-white/5 pt-3">
                <Stat label="Payoff Duration" value={r ? `${r.months} mo` : "—"} />
                <Stat label="Total Interest" value={r ? fmtMoney(r.total_interest) : "—"} />
                <Stat label="Debt-Free Month" value={r?.payoff_date || "—"} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
