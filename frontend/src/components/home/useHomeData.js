import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "../../lib/api";

const calculate = (extra) => api.post("/strategies/calculate", { strategy: "avalanche", extra_payment: extra }).then((r) => r.data);
const calendarMonth = (date) =>
  api.get("/calendar/month", { params: { year: date.getFullYear(), month: date.getMonth() + 1 } }).then((r) => r.data);

// The first payment not yet marked paid: this month's, or next month's once this one is done.
async function findNextPayment() {
  const now = new Date();
  for (const date of [now, new Date(now.getFullYear(), now.getMonth() + 1, 1)]) {
    const data = await calendarMonth(date);
    const event = data.events.find((e) => !e.is_paid && e.balance > 0);
    if (event) return { ...event, year: data.year, month: data.month };
  }
  return null;
}

export default function useHomeData() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [extra, setExtra] = useState(0);
  const [boosted, setBoosted] = useState(null);

  const load = useCallback(async () => {
    try {
      setFailed(false);
      const [debts, base, history, planner, transactions, next] = await Promise.all([
        api.get("/debts").then((r) => r.data),
        calculate(0),
        api.get("/debts/history").then((r) => r.data),
        api.get("/user/budget-planner").then((r) => r.data),
        api.get("/transactions").then((r) => r.data),
        findNextPayment(),
      ]);
      setData({ debts, base, history, planner, transactions, next });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!extra) return undefined;
    let current = true;
    calculate(extra)
      .then((plan) => current && setBoosted({ extra, plan }))
      .catch(() => current && toast.error("Couldn't calculate that plan. Try again."));
    return () => {
      current = false;
    };
  }, [extra]);

  const setPaid = async (payment, isPaid) => {
    await api.post("/calendar/toggle-paid", {
      debt_id: payment.debt_id, year: payment.year, month: payment.month, is_paid: isPaid,
    });
    await load();
  };

  const markPaid = async (payment) => {
    try {
      await setPaid(payment, true);
      toast.success(`${payment.name} marked as paid.`, {
        action: { label: "Undo", onClick: () => setPaid(payment, false).catch(() => toast.error("Couldn't undo.")) },
      });
    } catch {
      toast.error("Couldn't mark that payment. Try again.");
    }
  };

  // Keep showing the last plan while a newly picked amount is being calculated.
  const plan = extra && boosted ? boosted.plan : data?.base;
  const planExtra = extra && boosted ? boosted.extra : 0;

  return { data, failed, load, extra, setExtra, plan, planExtra, markPaid };
}
