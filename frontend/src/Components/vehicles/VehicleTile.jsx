import { formatNumber } from "../../utils/format";

// One vehicle in the "Digital Garage Hub". Click it to make it the active vehicle.
export default function VehicleTile({ vehicle, selected, onSelect, onEdit, onDelete }) {
  return (
    <div
      className={`rounded-lg border bg-white p-3 ${
        selected ? "border-gold ring-2 ring-gold" : "border-slate-200"
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(vehicle)}
        aria-pressed={selected}
        className="block w-full text-left"
      >
        <p className="text-sm font-bold text-ink-deep">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {vehicle.license_plate} · {formatNumber(vehicle.mileage)} km
        </p>
      </button>
      <button
        type="button"
        onClick={() => onEdit(vehicle)}
        className="mt-2 block text-left text-xs font-bold text-ink-deep hover:underline"
      >
        Update mileage &amp; details
      </button>
      <button
        type="button"
        onClick={() => onDelete(vehicle)}
        className="mt-1 block text-left text-xs font-bold text-red-700 hover:underline"
      >
        Remove vehicle
      </button>
    </div>
  );
}
