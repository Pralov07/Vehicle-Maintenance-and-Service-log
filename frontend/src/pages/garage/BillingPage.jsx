import { useCallback, useEffect, useState } from "react";
import { api, toQuery } from "../../api/client";
import { getCustomerVehicles, getGarageStats } from "../../api/garage";
import Modal from "../../components/ui/Modal";
import { Shell, Table, Heading, field, card, gold, money, day } from "../../components/garage/parts";

export default function BillingPage() {
  const [stats, setStats] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [receipts, setReceipts] = useState({ receipts: [], count: 0, billed: 0 });
  const [filter, setFilter] = useState({ vehicleId: "", from: "", to: "" });
  const [items, setItems] = useState(null);
  const [view, setView] = useState(null);
  const [error, setError] = useState("");
  const query = toQuery(filter);

  const load = useCallback(
    () => Promise.all([getGarageStats(), getCustomerVehicles(), api("/garage/estimates"), api(`/garage/receipts${query}`)])
      .then(([s, v, e, r]) => { setStats(s); setVehicles(v.vehicles); setEstimates(e.estimates); setReceipts(r); setError(""); })
      .catch((e) => setError(e.message)),
    [query],
  );
  useEffect(() => { load(); }, [load]);

  const run = async (action) => {
    setError("");
    try { await action(); await load(); } catch (e) { setError(e.message); }
  };

  const create = (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const descriptions = form.getAll("description");
    const amounts = form.getAll("amount");
    run(async () => {
      await api("/garage/estimates", { method: "POST", body: {
        vehicleId: form.get("vehicleId"),
        discount: form.get("discount"),
        items: descriptions.map((description, i) => ({ description, amount: amounts[i] })),
      } });
      setItems(null);
    });
  };

  const vehicleOptions = vehicles.map((v) => <option key={v.id} value={v.id}>{v.license_plate} · {v.make} {v.model}</option>);

  if (view) {
    const done = view.status === "completed";
    return (
      <Shell error={error}>
        <Heading>{done ? "Receipt" : "Estimate"}</Heading>
        <div className="mb-3 flex flex-wrap gap-2 print:hidden">
          <button className={gold} onClick={() => window.print()}>Print</button>
          {done
            ? <a className={`${field} !w-auto font-bold`} href={`/api/garage/receipts/${view.id}/download`}>Download receipt</a>
            : <button className={`${field} !w-auto font-bold`} onClick={() => run(async () => setView((await api(`/garage/estimates/${view.id}/complete`, { method: "PATCH" })).receipt))}>Mark completed</button>}
          <button className={`${field} !w-auto font-bold`} onClick={() => setView(null)}>Back</button>
        </div>
        <div className={`${card} max-w-xl !p-6`}>
          <h3 className="font-display text-3xl font-bold">{view.shop_name}</h3>
          <p className="text-xs text-slate-500">{view.receipt_no} · {day(view.estimate_date)}</p>
          <p className="my-3">Customer: {view.customer_name}<br />Vehicle: {view.make} {view.model} · {view.license_plate}</p>
          {view.items.map((i, n) => <p key={n} className="flex justify-between border-t border-slate-200 py-1.5"><span>{i.description}</span><span>{money(i.amount)}</span></p>)}
          {Number(view.discount) > 0 && <p className="flex justify-between border-t border-slate-200 py-1.5"><span>Discount</span><span>-{money(view.discount)}</span></p>}
          <p className="flex justify-between border-t border-slate-300 pt-2 text-lg font-bold"><span>Total</span><span>{money(view.total)}</span></p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell error={error}>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <Heading>Invoice Estimates</Heading>
          <p className="mb-2 text-sm text-slate-500">Itemized estimates before repair work.</p>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {[[money(stats.billed_today), "Billed today"], [money(stats.billed_this_month), "This month"], [stats.estimates ?? 0, "Estimates"]].map(([n, label]) => (
              <div key={label} className={card}><p className="font-display text-3xl font-bold">{n}</p><p className="text-xs text-slate-500">{label}</p></div>
            ))}
          </div>
          <button className={`${gold} mb-3`} onClick={() => setItems(1)}>New estimate</button>
          <Table head={["Date", "Vehicle", "Items", "Total", "Actions"]} rows={estimates.map((e) => [
            e.id, day(e.estimate_date), `${e.make} ${e.model}`, e.item_count, money(e.total),
            <span className="flex gap-3 font-bold">
              <button className="text-green-800" onClick={() => setView(e)}>View &amp; print</button>
              <button className="text-red-700" onClick={() => window.confirm("Delete this estimate?") && run(() => api(`/garage/estimates/${e.id}`, { method: "DELETE" }))}>Delete</button>
            </span>,
          ])} />
        </div>

        <div className="min-w-0">
          <Heading>Receipts &amp; export</Heading>
          <p className="mb-2 text-sm text-slate-500">Completed jobs. Open a receipt to print it, or download a CSV.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="text-xs font-bold">Vehicle
              <select className={field} value={filter.vehicleId} onChange={(e) => setFilter({ ...filter, vehicleId: e.target.value })}>
                <option value="">All vehicles</option>{vehicleOptions}
              </select>
            </label>
            {[["from", "From"], ["to", "To"]].map(([key, label]) => (
              <label key={key} className="text-xs font-bold">{label}
                <input type="date" className={field} value={filter[key]} onChange={(e) => setFilter({ ...filter, [key]: e.target.value })} />
              </label>
            ))}
          </div>
          <a className={`${gold} my-3 inline-block`} href={`/api/garage/receipts/export${query}`}>Download CSV</a>
          <h3 className="mb-2 font-display text-2xl font-bold">{receipts.count} {receipts.count === 1 ? "job" : "jobs"} · Billed {money(receipts.billed)}</h3>
          <Table head={["Date", "Customer", "Vehicle", "Total", ""]} rows={receipts.receipts.map((r) => [
            r.id, day(r.estimate_date), r.customer_name, `${r.make} ${r.model}`, money(r.total),
            <button className="font-bold text-green-800" onClick={() => setView(r)}>Receipt</button>,
          ])} />
        </div>
      </div>

      {items && (
        <Modal title="New estimate" onClose={() => setItems(null)}>
          <form onSubmit={create} className="space-y-3">
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <select name="vehicleId" required aria-label="Vehicle" className={field}><option value="">Select a vehicle</option>{vehicleOptions}</select>
            {Array.from({ length: items }, (_, i) => (
              <div key={i} className="flex gap-2">
                <input name="description" required aria-label="Description" placeholder="Description" className={field} />
                <input name="amount" type="number" min="0" step="0.01" required aria-label="Amount" placeholder="Amount" className={field} />
              </div>
            ))}
            <button type="button" className="text-sm font-bold" onClick={() => setItems(items + 1)}>+ Add item</button>
            <input name="discount" type="number" min="0" step="0.01" aria-label="Discount" placeholder="Discount" className={field} />
            <button className={gold}>Save estimate</button>
          </form>
        </Modal>
      )}
    </Shell>
  );
}
