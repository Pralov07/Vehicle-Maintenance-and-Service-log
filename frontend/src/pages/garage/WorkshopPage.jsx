import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client";
import { changeJobStatus, createJob, getCustomerVehicles, getJobs, updateJob } from "../../api/garage";
import JobForm from "../../components/jobs/JobForm";
import Modal from "../../components/ui/Modal";
import { Shell, Table, Heading, field, card, money, day } from "../../components/garage/parts";

const STAGES = {
  checked_in: ["Checked-in", "in_progress", "Move to In progress"],
  in_progress: ["In progress", "ready", "Move to Ready"],
  ready: ["Ready for pickup", "picked_up", "Customer picked up"],
};
const LABEL = { checked_in: "Checked-in", in_progress: "In progress", ready: "Ready", picked_up: "Picked up", void: "Void" };

export default function WorkshopPage() {
  const [data, setData] = useState({ vehicles: [], jobs: [], mechanics: [] });
  const [plate, setPlate] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(null);
  const [history, setHistory] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => Promise.all([getCustomerVehicles(), getJobs(), api("/garage/mechanics")])
      .then(([v, j, m]) => setData({ vehicles: v.vehicles, jobs: j.jobs, mechanics: m.mechanics }))
      .catch((e) => setError(e.message)),
    [],
  );
  useEffect(() => { load(); }, [load]);

  const run = async (action) => {
    setError("");
    try { await action(); await load(); } catch (e) { setError(e.message); }
  };
  const { vehicles, jobs, mechanics } = data;
  const open = jobs.filter((j) => STAGES[j.status]);
  const voidJob = (j) => window.confirm(`Void "${j.task}"?`) && run(() => changeJobStatus(j.id, "void"));
  const found = jobs.filter((j) =>
    (!status || j.status === status) &&
    `${j.task} ${j.mechanic ?? ""} ${j.license_plate} ${j.customer_name}`.toLowerCase().includes(search.toLowerCase()));
  const rows = (list) => list.map((j) => [
    j.id, day(j.created_at), `${j.make} ${j.model}`, j.task, LABEL[j.status], money(j.total_cost),
    STAGES[j.status] && (
      <span className="flex gap-3 font-bold">
        <button onClick={() => setEditing(j)}>Edit</button>
        <button className="text-red-700" onClick={() => voidJob(j)}>Void</button>
      </span>
    ),
  ]);
  const head = ["Date", "Vehicle", "Task", "Status", "Total", ""];

  return (
    <Shell error={error}>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <Heading>Customer Vehicles</Heading>
          <input aria-label="Search by license plate" placeholder="Search by license plate" value={plate} onChange={(e) => setPlate(e.target.value)} className={field} />
          <div className="mt-3 grid max-h-80 gap-3 overflow-y-auto sm:grid-cols-3">
            {vehicles.filter((v) => v.license_plate.toLowerCase().includes(plate.toLowerCase())).map((v) => (
              <div key={v.id} className={card}>
                <h3 className="font-display text-xl font-bold">{v.make} {v.model}</h3>
                <p className="text-xs text-slate-500">{v.license_plate} · {v.owner_name}</p>
                <button className="block text-xs font-bold" onClick={() => setEditing({ vehicle_id: v.id })}>New job card</button>
                <button className="block text-xs font-bold" onClick={() => run(async () => setHistory(await api(`/garage/vehicles/${v.id}/history`)))}>Repair history</button>
              </div>
            ))}
          </div>

          <Heading>Shop Progress Board</Heading>
          <div className="grid items-start gap-3 sm:grid-cols-3">
            {Object.entries(STAGES).map(([key, [title, next, action]]) => (
              <div key={key} className={card}>
                <h3 className="font-display text-xl font-bold">{title}</h3>
                {open.filter((j) => j.status === key).map((j) => (
                  <div key={j.id} className="mt-2 border-t border-slate-100 pt-2 text-xs">
                    <p className="text-sm font-bold">{j.task}</p>
                    <p className="text-slate-500">{j.license_plate} · {Number(j.labor_hours)} h · {money(j.total_cost)}</p>
                    <select aria-label="Mechanic" className={`${field} my-2`} value={j.mechanic ?? ""} onChange={(e) => e.target.value && run(() => updateJob(j.id, { mechanic: e.target.value }))}>
                      <option value="">Assign mechanic</option>
                      {[...new Set([j.mechanic, ...mechanics.map((m) => m.name)].filter(Boolean))].map((n) => <option key={n} value={n}>Mechanic: {n}</option>)}
                    </select>
                    <div className="flex justify-between font-bold">
                      <button onClick={() => run(() => changeJobStatus(j.id, next))}>{action}</button>
                      <button className="text-red-700" onClick={() => voidJob(j)}>Void</button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <Heading>Job Cards</Heading>
          <div className="max-h-72 overflow-y-auto"><Table head={head} rows={rows(jobs.filter((j) => j.status !== "void"))} /></div>

          <Heading>Search Jobs</Heading>
          <div className="mb-2 grid gap-2 sm:grid-cols-2">
            <input aria-label="Search jobs" placeholder="e.g. brake, Ram" value={search} onChange={(e) => setSearch(e.target.value)} className={field} />
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
              <option value="">All</option>
              {Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {(search || status) && <Table head={head} rows={rows(found)} />}

          <Heading>Operations &amp; Staff</Heading>
          <div className="grid grid-cols-3 gap-2">
            {[
              [jobs.filter((j) => j.status === "picked_up" && new Date(j.updated_at).toDateString() === new Date().toDateString()).length, "Done today"],
              [mechanics.length, "Technicians"],
              [open.length, "Pending"],
            ].map(([n, label]) => (
              <div key={label} className={card}><p className="font-display text-3xl font-bold">{n}</p><p className="text-xs text-slate-500">{label}</p></div>
            ))}
          </div>
          <div className="my-2 flex flex-wrap gap-2">
            {mechanics.map((m) => (
              <span key={m.id} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm">
                {m.name}
                <button aria-label={`Remove ${m.name}`} className="ml-2 text-red-700" onClick={() => window.confirm(`Remove ${m.name}?`) && run(() => api(`/garage/mechanics/${m.id}`, { method: "DELETE" }))}>×</button>
              </span>
            ))}
          </div>
          <form className="flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const form = e.target;
            run(async () => { await api("/garage/mechanics", { method: "POST", body: { name: form.name.value } }); form.reset(); });
          }}>
            <input name="name" required aria-label="Mechanic name" placeholder="Mechanic name" className={field} />
            <button className="shrink-0 rounded-lg border border-slate-300 bg-slate-100 px-4 font-bold">Add mechanic</button>
          </form>
        </div>
      </div>

      {editing && (
        <Modal title={editing.id ? "Edit job card" : "New job card"} onClose={() => setEditing(null)}>
          <JobForm initial={editing} vehicles={vehicles} onCancel={() => setEditing(null)} onSubmit={async (form) => {
            await (editing.id ? updateJob(editing.id, form) : createJob(form));
            setEditing(null);
            await load();
          }} />
        </Modal>
      )}
      {history && (
        <Modal title={`Repair history · ${history.vehicle.license_plate}`} onClose={() => setHistory(null)}>
          {history.logs.length === 0 && <p>No repairs recorded yet.</p>}
          {history.logs.map((l) => <p key={l.id} className="border-b border-slate-200 py-2">{day(l.service_date)} · {l.task} · {money(l.cost)}</p>)}
        </Modal>
      )}
    </Shell>
  );
}
