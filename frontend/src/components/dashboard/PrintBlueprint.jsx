import { fmtMoney } from "../../lib/api";

export default function PrintBlueprint({ avalanche, avgApr, debts, totalDebt, totalMin, user }) {
  return (
    <div className="hidden print:block text-slate-900 bg-white p-8 max-w-4xl mx-auto print-block">
      <div className="border-b-2 border-slate-800 pb-4 mb-6">
        <h1 className="text-3xl font-bold tracking-tight">DEBTWISE PAYOFF BLUEPRINT</h1>
        <p className="text-slate-500 text-sm">Generated on {new Date().toLocaleDateString()} for {user?.name || "Premium User"}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div>
          <p className="font-semibold text-slate-700">Debt Overview</p>
          <p>Total Debt: {fmtMoney(totalDebt)}</p>
          <p>Monthly Minimums: {fmtMoney(totalMin)}</p>
          <p>Average APR: {avgApr.toFixed(2)}%</p>
        </div>
        <div>
          <p className="font-semibold text-slate-700">Projected Payoff: Save Most Money (Avalanche)</p>
          <p>Payoff Date: {avalanche?.payoff_date || "—"} ({avalanche?.months} months)</p>
          <p>Total Interest: {fmtMoney(avalanche?.total_interest)}</p>
          <p>Total Repayment: {fmtMoney(avalanche?.total_paid)}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-800 mb-3">Active Debt Accounts</h3>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-300 bg-slate-50">
              <th className="py-2 px-3 font-semibold text-slate-700">Name</th>
              <th className="py-2 px-3 font-semibold text-slate-700">Type</th>
              <th className="py-2 px-3 font-semibold text-slate-700">Balance</th>
              <th className="py-2 px-3 font-semibold text-slate-700">APR</th>
              <th className="py-2 px-3 font-semibold text-slate-700">Min Payment</th>
            </tr>
          </thead>
          <tbody>
            {debts.map((d, i) => (
              <tr key={i} className="border-b border-slate-200">
                <td className="py-2 px-3">{d.name}</td>
                <td className="py-2 px-3 uppercase text-xs">{d.type.replace("_", " ")}</td>
                <td className="py-2 px-3">{fmtMoney(d.balance)}</td>
                <td className="py-2 px-3">{d.apr.toFixed(1)}%</td>
                <td className="py-2 px-3">{fmtMoney(d.min_payment)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-3">Payoff Sequence Timeline</h3>
        <div className="space-y-4">
          {[...debts]
            .map((d) => {
              const match = avalanche?.per_debt?.find((p) => p.debt_id === d.debt_id);
              return {
                ...d,
                payoff_month: match ? match.payoff_month : 999,
              };
            })
            .sort((a, b) => a.payoff_month - b.payoff_month)
            .map((d, index) => {
              const targetDate = (() => {
                if (d.payoff_month === 999) return "—";
                const now = new Date();
                now.setDate(1);
                now.setMonth(now.getMonth() + d.payoff_month);
                return now.toLocaleDateString("en-US", { month: "short", year: "numeric" });
              })();
              return (
                <div key={d.debt_id} className="border-l-2 border-slate-400 pl-4 py-1 text-sm">
                  <p className="font-semibold text-slate-800">
                    Step {index + 1}: {d.name} — Target Clear Date: {targetDate}
                  </p>
                  <p className="text-slate-600">
                    Starting Balance: {fmtMoney(d.balance)} at {d.apr.toFixed(1)}% APR (Clears in {d.payoff_month} months)
                  </p>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
