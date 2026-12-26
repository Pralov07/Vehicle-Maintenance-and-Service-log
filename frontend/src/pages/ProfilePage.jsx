import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import Page from "../components/layout/Page";

export default function ProfilePage() {
  const { user } = useAuth();
  const [error, setError] = useState("");

 const fixed = user.role === "admin"; // the server also locks the .env garage account

  const save = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/profile", { method: "PUT", body: Object.fromEntries(new FormData(e.target)) });
      window.location.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const upload = async (e) => {
    const body = new FormData();
    body.append("avatar", e.target.files[0]);
    try {
      await api("/profile/avatar", { method: "PUT", body });
      window.location.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Page title="Edit profile" subtitle="Your photo and personal information." action={<Link to="/dashboard" className="rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white">Back to dashboard</Link>}>
      {user.avatar_url && <img src={user.avatar_url} alt="Your profile" className="h-40 w-40 rounded-full object-cover" />}
      <label className="mt-6 block font-bold text-ink">
        {user.avatar_url ? "Change picture" : user.role === "owner" ? "Add a profile picture" : "Add a picture (optional)"}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="mt-2 block w-full font-normal" />
      </label>
      <form onSubmit={save} className="mt-8 max-w-md space-y-4">
        {[["name", "Full name", "text"], ["email", "Email", "email"], ["phone", "Phone (optional)", "tel"]].map(([key, label, type]) => (
          <label key={key} className="block font-bold text-ink">
            {label}
            <input name={key} type={type} required={key !== "phone"} readOnly={fixed && key !== "phone"} defaultValue={user[key] ?? ""} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-3 font-normal read-only:bg-slate-100" />
          </label>
        ))}
        <button className="rounded-lg bg-gold px-5 py-2.5 font-bold text-ink-deep">Save changes</button>
      </form>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </Page>
  );
}
