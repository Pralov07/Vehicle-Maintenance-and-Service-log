import { useEffect, useState } from "react";
import Page from "../../components/layout/Page";
import Alert from "../../components/ui/Alert";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { deleteUser, getUsers, makeUserAdmin, setUserStatus } from "../../api/admin";
import { useAuth } from "../../hooks/useAuth";
import { capitalize, formatDate } from "../../utils/format";

const STATUS_STYLE = {
  active: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  suspended: "bg-red-100 text-red-800",
};

// ADMIN: manage users (read, approve / suspend, promote, delete)
export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [confirm, setConfirm] = useState(null); // { type: "delete" | "admin", user }

  // READ
  useEffect(() => {
    getUsers()
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // UPDATE status
  async function changeStatus(u, status) {
    try {
      const data = await setUserStatus(u.id, status);
      setUsers(users.map((x) => (x.id === u.id ? { ...x, ...data.user } : x)));
      setNotice(`${u.name} is now ${status}`);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // UPDATE role / DELETE (after confirmation)
  async function handleConfirm() {
    const { type, user: target } = confirm;
    if (type === "delete") {
      await deleteUser(target.id);
      setUsers(users.filter((x) => x.id !== target.id));
      setNotice(`${target.name} was deleted`);
    } else {
      const data = await makeUserAdmin(target.id);
      setUsers(users.map((x) => (x.id === target.id ? { ...x, ...data.user } : x)));
      setNotice(`${target.name} is now an admin`);
    }
    setConfirm(null);
  }

  const term = search.trim().toLowerCase();
  const visible = users.filter(
    (u) =>
      (!roleFilter || u.role === roleFilter) &&
      (!term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)),
  );
  const pending = users.filter((u) => u.status === "pending").length;

  return (
    <Page
      eyebrow="Admin"
      title="Users"
      subtitle={`${users.length} accounts${pending ? ` · ${pending} awaiting approval` : ""}`}
    >
      <div className="flex flex-col gap-4">
        <Alert>{error}</Alert>
        <Alert type="success">{notice}</Alert>

        <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-[1fr_200px]">
          <Input id="search" label="Search" placeholder="Name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select id="role" label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All roles</option>
            <option value="owner">Owner</option>
            <option value="garage">Garage</option>
            <option value="admin">Admin</option>
          </Select>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading…</td></tr>
              ) : visible.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No users found.</td></tr>
              ) : (
                visible.map((u) => {
                  const isMe = u.id === me.id;
                  return (
                    <tr key={u.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-bold text-ink-deep">{u.name}{isMe && <span className="ml-2 text-xs font-normal text-slate-500">(you)</span>}</p>
                        <p className="text-xs text-slate-500">{u.email}{u.shop_name && ` · ${u.shop_name}`}</p>
                      </td>
                      <td className="px-4 py-3">{capitalize(u.role)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[u.status] ?? ""}`}>{capitalize(u.status)}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{formatDate(u.created_at)}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {isMe ? (
                          <span className="text-xs text-slate-400">-</span>
                        ) : (
                          <>
                            {u.status === "pending" && <button className="mr-3 font-bold text-green-700 hover:underline" onClick={() => changeStatus(u, "active")}>Approve</button>}
                            {u.status === "active" && <button className="mr-3 font-bold text-amber-700 hover:underline" onClick={() => changeStatus(u, "suspended")}>Suspend</button>}
                            {u.status === "suspended" && <button className="mr-3 font-bold text-green-700 hover:underline" onClick={() => changeStatus(u, "active")}>Activate</button>}
                            {u.role !== "admin" && <button className="mr-3 font-bold text-ink hover:underline" onClick={() => setConfirm({ type: "admin", user: u })}>Make admin</button>}
                            <button className="font-bold text-red-700 hover:underline" onClick={() => setConfirm({ type: "delete", user: u })}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {confirm && (
        <ConfirmDialog
          title={confirm.type === "delete" ? "Delete user?" : "Make admin?"}
          message={
            confirm.type === "delete"
              ? `${confirm.user.name} and all of their data will be permanently deleted.`
              : `${confirm.user.name} will get full admin access.`
          }
          confirmLabel={confirm.type === "delete" ? "Delete" : "Make admin"}
          danger={confirm.type === "delete"}
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </Page>
  );
}
