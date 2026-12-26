import { useCallback, useEffect, useState } from "react";
import { api } from "../../api/client";
import Page from "../layout/Page";

const box = "w-full rounded-lg border border-slate-300 bg-white p-3";

// One list + form used by Documents and Notices
export default function CrudPage({ title, subtitle, path, fields, canEdit, withFile }) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api(path).then((d) => setItems(d.items)).catch((e) => setError(e.message)),
    [path],
  );
  useEffect(() => { load(); }, [load]);

  const run = async (action) => {
    setError("");
    try { await action(); await load(); return true; }
    catch (e) { setError(e.message); return false; }
  };

  const save = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const ok = await run(() => api(editing ? `${path}/${editing.id}` : path, {
      method: editing ? "PUT" : "POST",
      body: withFile && !editing ? data : Object.fromEntries(data),
    }));
    if (ok) { setEditing(null); form.reset(); }
  };

  return (
    <Page title={title} subtitle={subtitle}>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      <div className={canEdit ? "grid items-start gap-8 lg:grid-cols-[22rem_1fr]" : ""}>
        {canEdit && (
          <form key={editing?.id ?? "new"} onSubmit={save} className="space-y-3">
            {fields.map((f) => (
              <label key={f.name} className="block font-medium">
                {f.label}
                <input name={f.name} type={f.type ?? "text"} required={!f.optional} defaultValue={editing?.[f.name] ?? ""} className={box} />
              </label>
            ))}
            {withFile && !editing && (
              <label className="block font-medium">
                PDF or photo, up to 5 MB
                <input name="file" type="file" required accept=".pdf,image/jpeg,image/png,image/webp" className={box} />
              </label>
            )}
            <button className="rounded-lg bg-gold px-5 py-2.5 font-bold text-ink-deep">{editing ? "Save changes" : "Add"}</button>
            {editing && <button type="button" onClick={() => setEditing(null)} className="ml-3 underline">Cancel</button>}
          </form>
        )}
        <ul className="divide-y divide-slate-300 border-y border-slate-300">
          {items.length === 0 && <li className="py-4 text-slate-600">Nothing here yet.</li>}
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0 break-words">
                <h2 className="font-display text-2xl font-bold text-ink-deep">{item.title}</h2>
                <p className="text-slate-600">{withFile ? (item.expires_on ? `Expires ${item.expires_on}` : "No expiry date") : item.body}</p>
              </div>
              <div className="flex gap-4 font-bold">
                {withFile && <a href={`/api${path}/${item.id}/file`} target="_blank" rel="noreferrer">Open file</a>}
                {canEdit && <button onClick={() => setEditing(item)}>Edit</button>}
                {canEdit && <button className="text-red-700" onClick={() => window.confirm(`Delete "${item.title}"?`) && run(() => api(`${path}/${item.id}`, { method: "DELETE" }))}>Delete</button>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
