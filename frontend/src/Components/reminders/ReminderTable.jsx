import { describeDue, reminderStatus } from "../../utils/format";

const STATUS = {
  overdue: { label: "Overdue", style: "font-bold text-red-700" },
  due_soon: { label: "Due soon", style: "font-bold text-ink-deep" },
  upcoming: { label: "Upcoming", style: "text-slate-500" },
};

export default function ReminderTable({ reminders, onDone, onDismiss }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full min-w-[480px] text-left text-xs">
        <thead className="text-slate-500">
          <tr className="border-b border-slate-200">
            <th className="px-3 py-2 font-medium">Task</th>
            <th className="px-3 py-2 font-medium">Due</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {reminders.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-3 py-5 text-center text-slate-500">
                No open reminders.
              </td>
            </tr>
          ) : (
            reminders.map((r) => {
              const status = STATUS[reminderStatus(r)];
              return (
                <tr key={r.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-3">
                    {r.task}
                    <span className="block text-[11px] text-slate-400">
                      {r.make} {r.model}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">{describeDue(r)}</td>
                  <td className={`px-3 py-3 whitespace-nowrap ${status.style}`}>{status.label}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <button type="button" className="mr-4 font-bold text-green-700 hover:underline" onClick={() => onDone(r)}>
                      Mark done and log it
                    </button>
                    <button type="button" className="font-bold text-red-700 hover:underline" onClick={() => onDismiss(r)}>
                      Dismiss
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
