import { fmtMoney } from "../../lib/api";
import { card, monthLabel } from "./ui";

const OPTIONS = [0, 150, 300, 600];
const MAX_MONTHS = 600; // the server stops simulating here

export default function PayoffPlanCard({ base, plan, planExtra, extra, setExtra, totalDebt }) {
  const neverEnds = plan.months >= MAX_MONTHS;
  const span = Math.max(base.months, plan.months, 1);
  const top = Math.max(totalDebt, ...base.schedule.map((s) => s.total_remaining), 1);
  const path = (result) =>
    [totalDebt, ...result.schedule.map((s) => s.total_remaining)]
      .map((v, i) => `${i ? "L" : "M"}${((i / span) * 600).toFixed(1)} ${(179 - (v / top) * 178).toFixed(1)}`)
      .join(" ");
  const line = path(plan);
  const sooner = base.months - plan.months;
  const saved = base.total_interest - plan.total_interest;

  return (
    <section aria-label="Payoff plan" className={`${card} flex flex-col gap-5 sm:p-7`} data-testid="home-plan">
      <div className="flex flex-wrap justify-between gap-6">
        <div>
          <p className="font-medium text-[#9AA4BF]">Debt-free by</p>
          <p className="font-display text-5xl sm:text-6xl font-semibold leading-tight" data-testid="home-free-date">
            {neverEnds ? "Not yet" : monthLabel(plan.months)}
          </p>
          <p className="text-[#9AA4BF]">
            {neverEnds
              ? "These payments don't cover the interest. Try adding more each month."
              : `${plan.months} months from now · ${fmtMoney(plan.total_interest)} total interest`}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <p id="extra-label" className="font-medium text-[#9AA4BF]">Extra each month</p>
          <div role="group" aria-labelledby="extra-label" className="flex flex-wrap gap-2">
            {OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={extra === value}
                onClick={() => setExtra(value)}
                className={`h-11 min-w-[72px] rounded-[10px] border px-3.5 text-sm font-semibold ${
                  extra === value ? "border-[#2F5FE8] bg-[#2F5FE8] text-white" : "border-[#38436A] hover:bg-[#17234A]"
                }`}
              >
                {value ? `+$${value}` : "$0"}
              </button>
            ))}
          </div>
          <p className="font-semibold text-[#A9C1FF]">
            {!planExtra
              ? "Paying the minimums only"
              : base.months >= MAX_MONTHS
                ? `With $${planExtra} extra each month`
                : `${sooner} months sooner, ${fmtMoney(saved)} less interest`}
          </p>
        </div>
      </div>

      <div>
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Total balance over time with this plan" className="block h-[200px] w-full">
          <path d="M0 179H600M0 90H600M0 1H600" stroke="#222B45" fill="none" vectorEffect="non-scaling-stroke" />
          <path d={`${line} L${((plan.schedule.length / span) * 600).toFixed(1)} 179 L0 179 Z`} fill="#17234A" />
          {planExtra > 0 && (
            <path d={path(base)} stroke="#7C87A6" strokeWidth="2" strokeDasharray="5 5" fill="none" vectorEffect="non-scaling-stroke" />
          )}
          <path d={line} stroke="#5B8CFF" strokeWidth="3" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="flex justify-between pt-1.5 text-xs text-[#9AA4BF]">
          <span>Today · {fmtMoney(totalDebt)}</span>
          <span>{span >= MAX_MONTHS ? "50 years" : monthLabel(span)}</span>
        </div>
      </div>

      {planExtra > 0 && (
        <div className="flex flex-wrap gap-5 text-xs text-[#C0C8DE]">
          <span className="flex items-center gap-2"><span className="h-[3px] w-[18px] bg-[#5B8CFF]" />Your plan</span>
          <span className="flex items-center gap-2"><span className="w-[18px] border-t-2 border-dashed border-[#7C87A6]" />Minimums only</span>
        </div>
      )}
    </section>
  );
}
