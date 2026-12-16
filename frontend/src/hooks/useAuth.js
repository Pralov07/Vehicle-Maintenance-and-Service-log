import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  const role = ctx.user?.role;
  return {
    ...ctx,
    isOwner: role === "owner",
    isGarage: role === "garage",
    isAdmin: role === "admin",
  };
}
