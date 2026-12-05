// Starter data used by initDb.js the first time the server runs.
// (This file replaces studentData.js from the reference project.)

// Global service categories (admins can add, rename and remove them later)
export const DEFAULT_CATEGORIES = ["Engine", "Oil", "Brake oil", "Brakes", "Tires", "Wiring"];

// One demo account per role, matching the prototype screenshots.
// CHANGE or delete these before deploying anywhere public.
export const DEMO_USERS = [
  {
    name: "Demo Owner",
    email: "owner@demo.com",
    password: "Owner@1234",
    role: "owner",
    status: "active",
  },
  {
    name: "Demo Mechanic",
    email: "garage@demo.com",
    password: "Garage@1234",
    role: "garage",
    status: "active", // demo garage is pre-approved
    shopName: "Himal Auto Works",
  },
  {
    name: "Pralov Dhital",
    email: "admin@demo.com",
    password: "Admin@1234",
    role: "admin",
    status: "active",
  },
];
