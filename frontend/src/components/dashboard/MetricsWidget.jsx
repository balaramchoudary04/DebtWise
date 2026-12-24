import { CalendarClock, CalendarHeart, Percent, Wallet } from "lucide-react";
import { fmtMoney } from "../../lib/api";
import Metric from "./Metric";

export default function MetricsWidget({ avalanche, avgApr, totalDebt, totalMin }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
      <Metric
        label="Total debt"
        value={fmtMoney(totalDebt)}
        icon={<Wallet className="w-4 h-4 text-blue-400" />}
        testid="metric-total-debt"
      />
      <Metric
        label="Monthly minimums"
        value={fmtMoney(totalMin)}
        icon={<CalendarClock className="w-4 h-4 text-amber-400" />}
        testid="metric-monthly-min"
      />
      <Metric
        label="Avg APR"
        value={`${avgApr.toFixed(2)}%`}
        icon={<Percent className="w-4 h-4 text-fuchsia-400" />}
        testid="metric-avg-apr"
      />
      <Metric
        label="Debt-free by"
        value={avalanche?.payoff_date || "—"}
        sub={avalanche ? `${avalanche.months} months` : "Add debts"}
        icon={<CalendarHeart className="w-4 h-4 text-emerald-400" />}
        testid="metric-payoff-date"
      />
    </div>
  );
}
