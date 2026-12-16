import { useEffect, useState } from "react";
import Page from "../../components/layout/Page";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import CategoryForm from "../../components/admin/CategoryForm";
import { createCategory, deleteCategory, getAdminCategories, updateCategory } from "../../api/admin";

// ADMIN: CRUD for service categories (Engine, Oil, Brakes...)
export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // READ
  useEffect(() => {
    getAdminCategories()
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // CREATE or UPDATE
  async function handleSave(name) {
    if (editing.id) {
      const data = await updateCategory(editing.id, name);
      setCategories(categories.map((c) => (c.id === data.category.id ? data.category : c)));
      setNotice("Category renamed");
    } else {
      const data = await createCategory(name);
      setCategories([...categories, data.category]);
      setNotice("Category added");
    }
    setEditing(null);
  }

  // DELETE
  async function handleDelete() {
    await deleteCategory(deleting.id);
    setCategories(categories.filter((c) => c.id !== deleting.id));
    setDeleting(null);
    setNotice("Category deleted");
  }

  return (
    <Page
      eyebrow="Admin"
      title="Service Categories"
      subtitle="Categories owners and garages can pick when logging a service."
      action={<Button onClick={() => { setNotice(""); setEditing({}); }}>+ Add category</Button>}
    >
      <div className="flex max-w-2xl flex-col gap-4">
        <Alert>{error}</Alert>
        <Alert type="success">{notice}</Alert>

        <ul className="divide-y divide-slate-100 rounded-2xl bg-white shadow-sm">
          {loading ? (
            <li className="px-5 py-8 text-center text-slate-500">Loading…</li>
          ) : categories.length === 0 ? (
            <li className="px-5 py-8 text-center text-slate-500">No categories yet.</li>
          ) : (
            categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-5 py-4">
                <span className="font-bold text-ink-deep">{c.name}</span>
                <span className="text-sm">
                  <button className="mr-4 font-bold text-ink hover:underline" onClick={() => { setNotice(""); setEditing(c); }}>Rename</button>
                  <button className="font-bold text-red-700 hover:underline" onClick={() => setDeleting(c)}>Delete</button>
                </span>
              </li>
            ))
          )}
        </ul>
      </div>

      {editing && (
        <Modal title={editing.id ? "Rename category" : "Add category"} onClose={() => setEditing(null)}>
          <CategoryForm initial={editing} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete category?"
          message={`"${deleting.name}" will be removed. Existing service entries keep their data but lose this category.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Page>
  );
}
