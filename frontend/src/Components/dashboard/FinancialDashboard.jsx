import { formatNumber } from "../../utils/format";

// Months from the first spending month to the last one, with 0 for months without
// entries, limited to the 6 most recent (so the chart has no gaps).
function buildMonths(monthly) {
  if (monthly.length === 0) return [];
  const totals = new Map(monthly.map((m) => [m.month, Number(m.total)]));
  const [startY, startM] = monthly[0].month.split("-").map(Number);
  const [endY, endM] = monthly[monthly.length - 1].month.split("-").map(Number);
  const months = [];
  for (let y = startY, m = startM; y < endY || (y === endY && m <= endM); m === 12 ? (y++, (m = 1)) : m++) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    months.push({ month: key, total: totals.get(key) ?? 0 });
  }
  return months.slice(-6);
}

function Stat({ value, label }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="font-display text-3xl font-bold text-ink-deep">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

export default function FinancialDashboard({ data }) {
  const months = buildMonths(data?.monthly ?? []);
  const max = Math.max(1, ...months.map((m) => m.total));

  return (
    <section className="min-w-0">
      <h2 className="font-display text-3xl font-bold text-ink-deep">Financial Dashboard</h2>
      <p className="text-xs text-slate-500">Totals update when you add, edit or delete an entry.</p>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <Stat value={formatNumber(data?.total_spent)} label="Total spent" />
        <Stat value={formatNumber(data?.this_month)} label="This month" />
        <Stat value={Number(data?.entries ?? 0)} label="Entries" />
      </div>

      <h3 className="mt-6 font-display text-2xl font-bold text-ink-deep">Spending per vehicle</h3>
      <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-500">
            <tr className="border-b border-slate-200">
              <th className="px-3 py-2 font-medium">Vehicle</th>
              <th className="px-3 py-2 font-medium">Entries</th>
              <th className="px-3 py-2 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {(data?.perVehicle ?? []).length === 0 ? (
              <tr><td colSpan={3} className="px-3 py-4 text-center text-slate-500">No vehicles yet.</td></tr>
            ) : (
              data.perVehicle.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-2.5">{v.year} {v.make} {v.model}</td>
                  <td className="px-3 py-2.5">{Number(v.entries)}</td>
                  <td className="px-3 py-2.5">{formatNumber(v.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <h3 className="mt-6 font-display text-2xl font-bold text-ink-deep">Monthly spending</h3>
      {months.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">Add service entries to see your monthly spending.</p>
      ) : (
        <div className="mt-3 flex h-44 items-end justify-around gap-3 px-2" role="img" aria-label="Monthly spending bar chart">
          {months.map((m) => (
            <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className="text-[11px] text-slate-500">{formatNumber(m.total)}</span>
              <div
                className="mt-1 w-full max-w-16 rounded-sm bg-gold"
                style={{ height: `${Math.max(3, (m.total / max) * 100)}%`, maxHeight: "calc(100% - 2.5rem)" }}
              />
              <span className="mt-1 text-[11px] text-slate-500">{m.month}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
