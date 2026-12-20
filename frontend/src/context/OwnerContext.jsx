/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react";
import { getVehicles } from "../api/owner";

export const OwnerContext = createContext(null);

const STORAGE_KEY = "autolog_active_vehicle";

function readSavedId() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

// Holds the owner's vehicles and which one is "active" (selected in My Garage,
// used as the default in Service Log). Shared by the three owner tabs.
export function OwnerProvider({ children }) {
  const [vehicles, setVehicles] = useState([]);
  const [savedId, setSavedId] = useState(readSavedId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let ignore = false;
    getVehicles()
      .then((data) => {
        if (ignore) return;
        setVehicles(data.vehicles);
        setError("");
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // If the saved vehicle was deleted, fall back to the first one
  const active = vehicles.find((v) => v.id === savedId) ?? vehicles[0] ?? null;

  const setActiveId = (id) => {
    setSavedId(id);
    try {
      localStorage.setItem(STORAGE_KEY, String(id));
    } catch {
      /* storage can be blocked; the selection then lasts until refresh */
    }
  };

  return (
    <OwnerContext.Provider value={{ vehicles, setVehicles, active, setActiveId, reload, loading, error }}>
      {children}
    </OwnerContext.Provider>
  );
}
