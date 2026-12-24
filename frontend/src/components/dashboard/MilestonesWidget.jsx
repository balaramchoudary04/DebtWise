import { Trophy } from "lucide-react";

export default function MilestonesWidget({ achievements, unlockedCount }) {
  return (
    <div className="glass rounded-2xl p-6 mb-10 animate-fade-up delay-100" data-testid="card-milestones">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-label">Achievements</p>
          <h3 className="font-display text-lg font-medium mt-1">Payoff milestones ({unlockedCount}/{achievements.length})</h3>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-slate-400">Total Score:</span>
          <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full text-xs font-semibold">
            <Trophy className="w-3.5 h-3.5" />
            {unlockedCount * 100} pts
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {achievements.map((ach) => (
          <div 
            key={ach.id}
            className={`p-4 rounded-xl border text-center transition-all duration-300 relative overflow-hidden ${
              ach.unlocked 
                ? "bg-emerald-600/5 border-emerald-500/30 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.05)]"
                : "bg-white/5 border-white/5 text-slate-500 opacity-60"
            }`}
          >
            <div className="text-3xl mb-3">{ach.icon}</div>
            <h4 className="font-display font-semibold text-sm mb-1.5 truncate">{ach.title}</h4>
            <p className="text-[10px] leading-snug text-slate-400">{ach.desc}</p>
            {ach.unlocked ? (
              <div className="absolute top-2 right-2 bg-emerald-500/20 border border-emerald-500/40 text-[9px] font-bold px-1.5 py-0.5 rounded text-emerald-400">
                UNLOCKED
              </div>
            ) : (
              <div className="absolute top-2 right-2 bg-white/5 border border-white/10 text-[9px] font-bold px-1.5 py-0.5 rounded text-slate-500">
                LOCKED
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
