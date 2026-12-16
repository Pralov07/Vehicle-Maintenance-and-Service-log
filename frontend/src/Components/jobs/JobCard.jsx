import Button from "../ui/Button";
import { formatMoney } from "../../utils/format";

// What the garage can do next with a job (matches the backend workflow)
const NEXT_STEP = {
  checked_in: { status: "in_progress", label: "Start work" },
  in_progress: { status: "ready", label: "Mark ready" },
  ready: { status: "picked_up", label: "Customer picked up" },
};

export default function JobCard({ job, onEdit, onMove, onVoid }) {
  const next = NEXT_STEP[job.status];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="font-bold text-ink-deep">{job.task}</p>
      <p className="mt-0.5 text-sm text-slate-600">
        {job.make} {job.model} ·{" "}
        <span className="whitespace-nowrap rounded border border-ink px-1.5 py-0.5 text-xs font-bold">{job.license_plate}</span>
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Customer: {job.customer_name}
        {job.mechanic && ` · Mechanic: ${job.mechanic}`}
      </p>
      <p className="mt-2 font-display text-2xl font-bold text-ink-deep">{formatMoney(job.total_cost)}</p>

      {next && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button className="min-h-9 px-3 text-sm" onClick={() => onMove(job, next.status)}>
            {next.label}
          </Button>
          <Button variant="outline" className="min-h-9 px-3 text-sm" onClick={() => onEdit(job)}>
            Edit
          </Button>
          <Button variant="outline" className="min-h-9 px-3 text-sm !border-red-300 !text-red-700 hover:!bg-red-50" onClick={() => onVoid(job)}>
            Void
          </Button>
        </div>
      )}
    </div>
  );
}
