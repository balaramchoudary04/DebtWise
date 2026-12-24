import { AlertCircle, Sparkles, Zap } from "lucide-react";

export default function SmartAdvisorWidget({ recommendations }) {
  return (
    <div className="glass rounded-2xl p-6 mb-10" data-testid="card-smart-advisor">
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-blue-400" />
        <div>
          <p className="text-label">Strategy Advisor</p>
          <h3 className="font-display text-lg font-medium mt-1">Smart recommendations</h3>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.map((rec, index) => (
          <div 
            key={index}
            className={`p-4 rounded-xl border text-xs leading-relaxed transition-all duration-300 ${
              rec.type === "warning" 
                ? "bg-rose-500/10 border-rose-500/20 text-rose-300 shadow-[0_0_15px_rgba(239,68,68,0.05)]"
                : rec.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.05)]"
                : "bg-blue-500/10 border-blue-500/20 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.05)]"
            }`}
          >
            <div className="font-semibold mb-1.5 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              {rec.type === "warning" ? <AlertCircle className="w-3.5 h-3.5 text-rose-400" /> : <Zap className="w-3.5 h-3.5" />}
              {rec.title}
            </div>
            {rec.text}
          </div>
        ))}
      </div>
    </div>
  );
}
