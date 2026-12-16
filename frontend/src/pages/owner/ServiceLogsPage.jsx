import { useEffect, useState } from "react";
import Page from "../../components/layout/Page";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import LogForm from "../../components/logs/LogForm";
import { useDebounce } from "../../hooks/useDebounce";
import { createLog, deleteLog, getCategories, getLogs, getVehicles, updateLog } from "../../api/owner";
import { formatDate, formatMoney } from "../../utils/format";

// OWNER: CRUD for service log entries, with search + filters
export default function ServiceLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [vehicles, setVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ vehicleId: "", categoryId: "", q: "" });
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = useDebounce(filters.q);

  // Dropdown data (once)
  useEffect(() => {
    Promise.all([getVehicles(), getCategories()])
      .then(([v, c]) => {
        setVehicles(v.vehicles);
        setCategories(c.categories);
      })
      .catch((err) => setError(err.message));
  }, []);

  // READ (again whenever a filter changes or an entry is saved/deleted)
  useEffect(() => {
    let ignore = false;
    getLogs({ vehicleId: filters.vehicleId, categoryId: filters.categoryId, q: q.trim() })
      .then((data) => {
        if (ignore) return;
        setLogs(data.logs);
        setTotal(data.total);
        setError("");
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [filters.vehicleId, filters.categoryId, q, reloadKey]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  // CREATE or UPDATE
  async function handleSave(form) {
    if (editing.id) await updateLog(editing.id, form);
    else await createLog(form);
    setNotice(editing.id ? "Service entry updated" : "Service entry added");
    setEditing(null);
    setReloadKey((k) => k + 1);
  }

  // DELETE
  async function handleDelete() {
    await deleteLog(deleting.id);
    setDeleting(null);
    setNotice("Service entry deleted");
    setReloadKey((k) => k + 1);
  }

  return (
    <Page
      eyebrow="Owner"
      title="Service Log"
      subtitle={`${logs.length} ${logs.length === 1 ? "entry" : "entries"} · Total ${formatMoney(total)}`}
      action={
        <Button onClick={() => { setNotice(""); setEditing({}); }} disabled={vehicles.length === 0}>
          + Add entry
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Alert>{error}</Alert>
        <Alert type="success">{notice}</Alert>
        {vehicles.length === 0 && !loading && (
          <Alert>Add a vehicle in My Garage before logging a service.</Alert>
        )}

        <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-3">
          <Input id="q" name="q" label="Search" placeholder="brakes, oil…" value={filters.q} onChange={handleFilter} />
          <Select id="fVehicle" name="vehicleId" label="Vehicle" value={filters.vehicleId} onChange={handleFilter}>
            <option value="">All vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.make} {v.model}</option>
            ))}
          </Select>
          <Select id="fCategory" name="categoryId" label="Category" value={filters.categoryId} onChange={handleFilter}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Cost</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Loading…</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No service entries found.</td></tr>
              ) : (
                logs.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(l.service_date)}</td>
                    <td className="px-4 py-3 font-bold text-ink-deep">
                      {l.task}
                      {l.garage_id && (
                        <span className="ml-2 rounded-full border border-ink px-2 py-0.5 text-[10px] font-bold text-ink">Verified garage</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{l.make} {l.model}<br /><span className="text-xs text-slate-500">{l.license_plate}</span></td>
                    <td className="px-4 py-3">{l.category ?? "-"}</td>
                    <td className="px-4 py-3 text-right font-bold">{formatMoney(l.cost)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button className="mr-3 font-bold text-ink hover:underline" onClick={() => { setNotice(""); setEditing(l); }}>Edit</button>
                      <button className="font-bold text-red-700 hover:underline" onClick={() => setDeleting(l)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <Modal title={editing.id ? "Edit service entry" : "Add service entry"} onClose={() => setEditing(null)}>
          <LogForm initial={editing} vehicles={vehicles} categories={categories} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete service entry?"
          message={`"${deleting.task}" will be permanently removed from your log.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Page>
  );
}
