import { useEffect, useState } from "react";
import Page from "../../components/layout/Page";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import JobCard from "../../components/jobs/JobCard";
import JobForm from "../../components/jobs/JobForm";
import { changeJobStatus, createJob, getCustomerVehicles, getJobs, updateJob } from "../../api/garage";

const COLUMNS = [
  { status: "checked_in", title: "Checked-in" },
  { status: "in_progress", title: "In progress" },
  { status: "ready", title: "Ready for pickup" },
  { status: "picked_up", title: "Picked up" },
];

// GARAGE: shop progress board (job cards): create, read, update, change status / void
export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [voiding, setVoiding] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    getCustomerVehicles()
      .then((data) => setVehicles(data.vehicles))
      .catch((err) => setError(err.message));
  }, []);

  // READ
  useEffect(() => {
    getJobs()
      .then((data) => {
        setJobs(data.jobs);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  // CREATE or UPDATE
  async function handleSave(form) {
    if (editing.id) await updateJob(editing.id, form);
    else await createJob(form);
    setNotice(editing.id ? "Job updated" : "Job card created");
    setEditing(null);
    refresh();
  }

  // Move to the next step of the workflow
  async function handleMove(job, status) {
    try {
      await changeJobStatus(job.id, status);
      setNotice(status === "picked_up" ? "Job completed and added to the customer's service log" : "Job status updated");
      setError("");
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  // DELETE (void) the job card
  async function handleVoid() {
    await changeJobStatus(voiding.id, "void");
    setVoiding(null);
    setNotice("Job voided");
    refresh();
  }

  const activeJobs = jobs.filter((j) => j.status !== "void");

  return (
    <Page
      eyebrow="Garage"
      title="Job Board"
      subtitle="Track every vehicle from check-in to pickup."
      action={<Button onClick={() => { setNotice(""); setEditing({}); }}>+ New job card</Button>}
    >
      <div className="flex flex-col gap-4">
        <Alert>{error}</Alert>
        <Alert type="success">{notice}</Alert>

        {loading ? (
          <p className="text-slate-500">Loading jobs…</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {COLUMNS.map((col) => {
              const items = activeJobs.filter((j) => j.status === col.status);
              return (
                <div key={col.status} className="rounded-2xl bg-slate-200/60 p-3">
                  <h2 className="mb-3 flex items-center justify-between px-1 font-display text-2xl font-bold text-ink-deep">
                    {col.title}
                    <span className="rounded-full bg-ink px-2.5 py-0.5 text-sm text-white">{items.length}</span>
                  </h2>
                  <div className="flex flex-col gap-3">
                    {items.length === 0 && <p className="px-1 py-4 text-center text-sm text-slate-500">No jobs</p>}
                    {items.map((job) => (
                      <JobCard key={job.id} job={job} onEdit={(j) => { setNotice(""); setEditing(j); }} onMove={handleMove} onVoid={setVoiding} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <Modal title={editing.id ? "Edit job card" : "New job card"} onClose={() => setEditing(null)}>
          <JobForm initial={editing} vehicles={vehicles} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {voiding && (
        <ConfirmDialog
          title="Void job card?"
          message={`"${voiding.task}" for ${voiding.license_plate} will be removed from the board. This cannot be undone.`}
          confirmLabel="Void job"
          danger
          onConfirm={handleVoid}
          onCancel={() => setVoiding(null)}
        />
      )}
    </Page>
  );
}
