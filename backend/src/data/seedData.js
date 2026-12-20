// Starter data used by initDb.js the first time the server runs.

// Global service categories (admins can add, rename and remove them later)
export const DEFAULT_CATEGORIES = ["Engine", "Oil", "Brake oil", "Brakes", "Tires", "Wiring"];

// FIXED ADMIN LOGIN. Admins cannot register on the website: this single account
// is created (and kept in sync) every time the server starts.
// Change the values in backend/.env (ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME).
export function getFixedAdmin() {
  return {
    name: process.env.ADMIN_NAME || "AutoLog Admin",
    email: (process.env.ADMIN_EMAIL || "admin@autolog.com").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "Admin@12345",
  };
}

// FIXED GARAGE LOGIN. Garages cannot register on the website either: this account
// is created (and kept in sync) every time the server starts.
// Change the values in backend/.env (GARAGE_EMAIL / GARAGE_PASSWORD / GARAGE_NAME / GARAGE_SHOP_NAME).
export function getFixedGarage() {
  return {
    name: process.env.GARAGE_NAME || "Himal Mechanic",
    shopName: process.env.GARAGE_SHOP_NAME || "Himal Auto Works",
    email: (process.env.GARAGE_EMAIL || "garage@autolog.com").trim().toLowerCase(),
    password: process.env.GARAGE_PASSWORD || "Garage@12345",
  };
}

// Demo owner. Only created on a brand new database (people register as owners on the website).
// Set SEED_DEMO_USERS=false in .env to skip it.
export const DEMO_USERS = [
  {
    name: "Demo Owner",
    email: "owner@demo.com",
    password: "Owner@1234",
    role: "owner",
    status: "active",
  },
];

// Sample data for the demo owner so the dashboard is not empty on first run
export const DEMO_OWNER_DATA = {
  vehicles: [
    { make: "Toyota", model: "Corolla", year: 2018, licensePlate: "BA 1 PA 2", mileage: 6000 },
    { make: "Honda", model: "Civic", year: 2020, licensePlate: "BA 5 KHA 77", mileage: 18500 },
    { make: "Suzuki", model: "Swift", year: 2015, licensePlate: "BA 9 CHA 4", mileage: 98200 },
  ],
  // vehicle = index in the list above
  logs: [
    { vehicle: 0, task: "Brakes #front", category: "Brakes", cost: 6500, date: "2026-09-10", mileage: 5800 },
    { vehicle: 0, task: "Oil change", category: "Oil", cost: 3000, date: "2026-08-05", mileage: 5000 },
    { vehicle: 0, task: "Wiper replacement", category: null, cost: 0, date: "2026-06-14", mileage: 4200 },
  ],
  reminders: [
    { vehicle: 0, task: "Oil change", dueMileage: 6200 },
    { vehicle: 0, task: "Tire rotation", dueDate: "2026-01-01" },
  ],
  job: { vehicle: 0, task: "Annual service", mechanic: "Hari" },
};
