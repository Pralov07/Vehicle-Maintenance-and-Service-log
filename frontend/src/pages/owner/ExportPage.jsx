import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import LogTable from "../../components/logs/LogTable";
import { useOwner } from "../../hooks/useOwner";
import { csvDownloadUrl, getExportPreview } from "../../api/owner";
import { formatNumber, startOfYearISO, todayISO } from "../../utils/format";
import { validateExportRange } from "../../utils/validators";

// OWNER tab 3: choose a vehicle + date range, then download a CSV or print
export default function ExportPage() {
  const { vehicles } = useOwner();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({ vehicleId: "", from: startOfYearISO(), to: todayISO() });
  const [preview, setPreview] = useState({ count: 0, total: 0, logs: [] });
  const [error, setError] = useState("");

  const rangeError = validateExportRange(filters);

  useEffect(() => {
    if (rangeError) return;
    let ignore = false;
    getExportPreview(filters)
      .then((d) => {
        if (ignore) return;
        setPreview(d);
        setError("");
      })
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [filters, rangeError]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-3xl font-bold text-ink-deep">Export &amp; print</h2>
        <p className="text-xs text-slate-500 print:hidden">
          Choose a vehicle and date range, then download a CSV or print your maintenance history and expenses.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 print:hidden">
        <Select id="vehicleId" name="vehicleId" label="Vehicle" value={filters.vehicleId} onChange={handleChange}>
          <option value="">All vehicles</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>{v.make} {v.model}</option>
          ))}
        </Select>
        <Input id="from" name="from" type="date" label="From" value={filters.from} onChange={handleChange} />
        <Input id="to" name="to" type="date" label="To" value={filters.to} onChange={handleChange} />
      </div>

      <Alert>{rangeError || error}</Alert>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Button
          className="min-h-10 px-5 text-sm"
          disabled={Boolean(rangeError)}
          onClick={() => window.location.assign(csvDownloadUrl(filters))}
        >
          Download CSV
        </Button>
        <Button variant="outline" className="min-h-10 px-5 text-sm" onClick={() => window.print()}>
          Print
        </Button>
        <Button variant="outline" className="min-h-10 px-5 text-sm" onClick={() => navigate("/owner/garage")}>
          Back
        </Button>
      </div>

      <h3 className="font-display text-2xl font-bold text-ink-deep">
        {preview.count} {preview.count === 1 ? "entry" : "entries"} · Total {formatNumber(preview.total)}
      </h3>
      <LogTable logs={preview.logs} showVehicle emptyText="No entries in this date range." />
    </div>
  );
}
