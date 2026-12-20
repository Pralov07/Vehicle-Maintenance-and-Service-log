import { useContext } from "react";
import { OwnerContext } from "../context/OwnerContext";

export function useOwner() {
  const ctx = useContext(OwnerContext);
  if (!ctx) throw new Error("useOwner must be used inside <OwnerProvider>");
  return ctx;
}
