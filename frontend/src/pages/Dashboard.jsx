import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import PrintBlueprint from "../components/dashboard/PrintBlueprint";
import DebtOrderList from "../components/home/DebtOrderList";
import Milestones from "../components/home/Milestones";
import MonthCard from "../components/home/MonthCard";
import NextPaymentCard from "../components/home/NextPaymentCard";
import PayoffPlanCard from "../components/home/PayoffPlanCard";
import useHomeData from "../components/home/useHomeData";
import { card, primaryBtn, secondaryBtn } from "../components/home/ui";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, failed, load, extra, setExtra, plan, planExtra, markPaid } = useHomeData();

  if (!data) {
    return failed ? (
      <div className={card} data-testid="dashboard-error">
        <p className="mb-4">Couldn't load your dashboard.</p>
        <button type="button" onClick={load} className={primaryBtn}>Try again</button>
      </div>
    ) : (
      <p className="text-[#9AA4BF]" data-testid="dashboard-loading">Loading dashboard…</p>
    );
  }

  const { debts, base, history, planner, transactions, next } = data;

  if (debts.length === 0) {
    return (
      <div data-testid="dashboard-empty">
        <h1 className="mb-6 font-display text-3xl font-semibold">Let's map your debt.</h1>
        <div className={`${card} text-center sm:p-12`}>
          <h2 className="mb-2 font-display text-2xl font-semibold">Add your first debt to begin</h2>
          <p className="mx-auto mb-6 max-w-md text-[#9AA4BF]">
            Credit card, student loan, car payment. You'll see when you can be debt-free and what to pay next.
          </p>
          <button type="button" onClick={() => navigate("/debts")} className={primaryBtn} data-testid="empty-add-debt-btn">
            Add a debt
          </button>
        </div>
      </div>
    );
  }

  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const totalMin = debts.reduce((s, d) => s + d.min_payment, 0);
  const avgApr = debts.reduce((s, d) => s + d.apr * d.balance, 0) / Math.max(totalDebt, 1);

  return (
    <div data-testid="dashboard-page">
      <PrintBlueprint avalanche={base} avgApr={avgApr} debts={debts} totalDebt={totalDebt} totalMin={totalMin} user={user} />

      <div className="flex flex-col gap-5 text-sm print:hidden">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold">Your plan</h1>
            <p className="text-[#9AA4BF]">{new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => navigate("/spending?action=add")} className={secondaryBtn}>
              Add transaction
            </button>
            <button type="button" onClick={() => navigate("/debts")} className={primaryBtn} data-testid="dashboard-add-debt-btn">
              Add debt
            </button>
          </div>
        </header>

        <PayoffPlanCard base={base} plan={plan} planExtra={planExtra} extra={extra} setExtra={setExtra} totalDebt={totalDebt} />

        <div className="grid items-start gap-5 xl:grid-cols-[3fr_2fr]">
          <DebtOrderList debts={debts} plan={plan} paidSoFar={history.total_paid_down} />
          <div className="flex min-w-0 flex-col gap-5">
            <NextPaymentCard next={next} extra={planExtra} markPaid={markPaid} />
            <MonthCard income={planner.monthly_income || 0} transactions={transactions} totalMin={totalMin} />
          </div>
        </div>

        <Milestones debts={debts} history={history} />
      </div>
    </div>
  );
}
