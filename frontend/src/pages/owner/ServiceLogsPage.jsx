import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import LogForm from "../../components/logs/LogForm";
import LogTable from "../../components/logs/LogTable";
import { useOwner } from "../../hooks/useOwner";
import { useDebounce } from "../../hooks/useDebounce";
import { createLog, deleteLog, getCategories, getLogs, updateLog } from "../../api/owner";
import { formatNumber } from "../../utils/format";

const EMPTY_FILTERS = { q: "", categoryId: "" };

// OWNER tab 2: service entries of the active vehicle (CRUD) + search across all vehicles
export default function ServiceLogsPage() {
  const { vehicles, active, loading: vehiclesLoading } = useOwner();

  const [categories, setCategories] = useState([]);
  const [entries, setEntries] = useState({ logs: [], total: 0 }); // active vehicle
  const [results, setResults] = useState({ logs: [], total: 0 }); // search results
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = useDebounce(filters.q);
  const activeId = active?.id;
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getCategories()
      .then((d) => setCategories(d.categories))
      .catch((err) => setError(err.message));
  }, []);

  // READ: entries of the active vehicle
  useEffect(() => {
    if (!activeId) return;
    let ignore = false;
    getLogs({ vehicleId: activeId })
      .then((d) => !ignore && setEntries({ logs: d.logs, total: d.total }))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [activeId, reloadKey]);

  // READ: search & filter across every vehicle
  useEffect(() => {
    let ignore = false;
    getLogs({ q: q.trim(), categoryId: filters.categoryId })
      .then((d) => !ignore && setResults({ logs: d.logs, total: d.total }))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [q, filters.categoryId, reloadKey]);

  // CREATE or UPDATE
  async function handleSave(form) {
    if (editing.id) await updateLog(editing.id, form);
    else await createLog(form);
    setNotice(editing.id ? "Service entry updated" : "Service entry added");
    setEditing(null);
    reload();
  }

  // DELETE
  async function handleDelete() {
    await deleteLog(deleting.id);
    setDeleting(null);
    setNotice("Service entry deleted");
    reload();
  }

  const filtered = filters.q || filters.categoryId;

  if (!vehiclesLoading && vehicles.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="font-display text-3xl font-bold text-ink-deep">No vehicles yet</p>
        <p className="mt-1 text-sm text-slate-600">Add a vehicle in My Garage before logging a service.</p>
        <Button as={Link} to="/owner/garage" className="mt-4 min-h-10 px-5 text-sm">
          Go to My Garage
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Alert>{error}</Alert>
      <Alert type="success">{notice}</Alert>

      <section>
        <h2 className="font-display text-3xl font-bold text-ink-deep">Service Log</h2>
        {active && (
          <p className="text-xs text-slate-500">
            Active vehicle: {active.year} {active.make} {active.model} ({active.license_plate})
          </p>
        )}
        <Button
          className="mt-3 min-h-10 px-5 text-sm"
          disabled={!active}
          onClick={() => { setNotice(""); setEditing({ vehicle_id: active.id }); }}
        >
          Add service entry
        </Button>
        <h3 className="mt-4 font-display text-2xl font-bold text-ink-deep">
          {entries.logs.length} {entries.logs.length === 1 ? "entry" : "entries"} · Total {formatNumber(entries.total)}
        </h3>
        <div className="mt-2">
          <LogTable
            logs={entries.logs}
            onEdit={(l) => { setNotice(""); setEditing(l); }}
            onDelete={setDeleting}
            emptyText="No entries for this vehicle yet."
          />
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl font-bold text-ink-deep">Search &amp; Filter</h2>
        <p className="text-xs text-slate-500">Search by keyword, tag or note and filter by category.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Input
            id="q"
            name="q"
            aria-label="Search"
            label=""
            placeholder="Search, e.g. Brakes or Mobil 1"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
          <Select
            id="categoryId"
            name="categoryId"
            aria-label="Category"
            value={filters.categoryId}
            onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Button variant="outline" className="min-h-11 px-5 text-sm" onClick={() => setFilters(EMPTY_FILTERS)} disabled={!filtered}>
            Clear filters
          </Button>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold text-ink-deep">
          {results.logs.length} {results.logs.length === 1 ? "result" : "results"} · Total {formatNumber(results.total)}
        </h3>
        <div className="mt-2">
          <LogTable logs={results.logs} showVehicle emptyText="No entries match your search." />
        </div>
      </section>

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
    </div>
  );
}
