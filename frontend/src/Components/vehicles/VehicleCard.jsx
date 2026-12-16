import Button from "../ui/Button";
import Odometer from "../ui/Odometer";

export default function VehicleCard({ vehicle, onEdit, onDelete }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-display text-3xl font-bold text-ink-deep">
        {vehicle.year} {vehicle.make} {vehicle.model}
      </h3>
      <span className="mt-2 w-fit rounded-md border-2 border-ink px-3 py-0.5 text-xs font-bold text-ink-deep">
        {vehicle.license_plate}
      </span>
      {vehicle.vin && <p className="mt-3 text-xs text-slate-500">VIN: {vehicle.vin}</p>}

      <p className="mb-1.5 mt-5 text-xs text-slate-500">Odometer (km)</p>
      <Odometer value={String(vehicle.mileage).padStart(6, "0")} />

      <div className="mt-6 flex gap-3">
        <Button variant="outline" className="min-h-10 flex-1 text-sm" onClick={() => onEdit(vehicle)}>
          Edit
        </Button>
        <Button variant="outline" className="min-h-10 flex-1 text-sm !border-red-300 !text-red-700 hover:!bg-red-50" onClick={() => onDelete(vehicle)}>
          Delete
        </Button>
      </div>
    </div>
  );
}
