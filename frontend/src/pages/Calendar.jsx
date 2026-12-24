import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import PaymentCalendar from "../components/PaymentCalendar";
import { api } from "../lib/api";

export default function Calendar() {
  const [debts, setDebts] = useState(null);

  const load = useCallback(
    () => api.get("/debts").then((r) => setDebts(r.data)).catch(() => toast.error("Couldn't load your debts.")),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  if (!debts) return <p className="text-slate-400 text-sm">Loading calendar…</p>;

  return (
    <div data-testid="calendar-page">
      <h1 className="mb-6 font-display text-3xl font-semibold">Payment calendar</h1>
      <PaymentCalendar debts={debts} strategy="avalanche" extra={0} onRefreshDebts={load} />
    </div>
  );
}
