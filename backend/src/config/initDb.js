import { createExtraTables } from "../models/extraModel.js";
import bcrypt from "bcryptjs";
import { ensureDatabase, testConnection } from "./db.js";
import {
  DEFAULT_CATEGORIES,
  DEMO_USERS,
  DEMO_OWNER_DATA,
  getFixedAdmin,
  getFixedGarage,
} from "../data/seedData.js";
import {
  createUsersTable,
  countUsers,
  createUser,
  upsertFixedUser,
  activatePendingGarages,
} from "../models/userModel.js";
import {
  createCategoriesTable,
  countCategories,
  createCategory,
  listCategories,
} from "../models/categoryModel.js";
import { createVehiclesTable, createVehicle } from "../models/vehicleModel.js";
import { createServiceLogsTable, createLog } from "../models/serviceLogModel.js";
import { createRemindersTable, createReminder } from "../models/reminderModel.js";
import { createJobsTable, createJob } from "../models/jobModel.js";
import { createEstimatesTable } from "../models/estimateModel.js";
import { createExportRecordsTable } from "../models/exportModel.js";

// Runs once when the server starts: makes sure the database and every table
// exist, then inserts starter data.
export async function initDb() {
  await ensureDatabase();
  await testConnection();

  // ORDER MATTERS: a table that points to another table (foreign key)
  // can only be created after the table it points to.
  await createUsersTable();
  await createCategoriesTable();
  await createVehiclesTable(); // needs users
  await createServiceLogsTable(); // needs vehicles, users, categories
  await createRemindersTable(); // needs users, vehicles
  await createJobsTable(); // needs vehicles, users
  await createEstimatesTable(); // needs vehicles, users
  await createExportRecordsTable(); // needs users

  await createExtraTables();

  await seedDefaults();
}

// Inserts default service categories and demo accounts, but only when the
// tables are empty, so restarting the server never creates duplicates.
async function seedDefaults() {
  if ((await countCategories()) === 0) {
    for (const name of DEFAULT_CATEGORIES) {
      await createCategory(name);
    }
    console.log("Default service categories created");
  }

  // Checked BEFORE the fixed accounts are added: sample data only goes into a brand new database
  const freshDatabase = Number(await countUsers()) === 0;

  // The admin and garage logins are fixed: created here, never through the register page
  const admin = getFixedAdmin();
  await upsertFixedUser({
    name: admin.name,
    email: admin.email,
    passwordHash: await bcrypt.hash(admin.password, 10),
    role: "admin",
  });
  const garage = getFixedGarage();
  const garageId = await upsertFixedUser({
    name: garage.name,
    email: garage.email,
    passwordHash: await bcrypt.hash(garage.password, 10),
    role: "garage",
    shopName: garage.shopName,
  });
  console.log(`Fixed logins ready: admin (${admin.email}) and garage (${garage.email})`);

  // Demo owner with sample data (people sign up as owners on the website)
  if (process.env.SEED_DEMO_USERS !== "false" && freshDatabase) {
    for (const u of DEMO_USERS) {
      const owner = await createUser(u.name, u.email, await bcrypt.hash(u.password, 10), u.role, u.status, null);
      console.log(`Demo owner created (${u.email})`);
      await seedOwnerSampleData(owner.id, garageId);
    }
  }

  // Release any garage that was still waiting from older versions
  const released = await activatePendingGarages();
  if (released > 0) console.log(`${released} waiting garage account(s) activated`);
}

// Fills the demo owner's dashboard with vehicles, logs, reminders and a live repair
async function seedOwnerSampleData(ownerId, garageId) {
  const categories = await listCategories();
  const categoryId = (name) => categories.find((c) => c.name === name)?.id ?? null;
  const d = DEMO_OWNER_DATA;

  const vehicles = [];
  for (const v of d.vehicles) vehicles.push(await createVehicle(ownerId, v));

  for (const l of d.logs) {
    await createLog({
      vehicleId: vehicles[l.vehicle].id, garageId: null, categoryId: l.category ? categoryId(l.category) : null,
      task: l.task, serviceDate: l.date, cost: l.cost, mileage: l.mileage,
      partsCost: 0, laborHours: 0, notes: null,
    });
  }
  for (const r of d.reminders) {
    await createReminder(ownerId, {
      vehicleId: vehicles[r.vehicle].id, task: r.task, dueDate: r.dueDate ?? null, dueMileage: r.dueMileage ?? null,
    });
  }
  await createJob(garageId, {
    vehicleId: vehicles[d.job.vehicle].id, task: d.job.task, mechanic: d.job.mechanic,
    laborHours: 0, laborCost: 0, partsCost: 0,
  });
  console.log("Sample data created for the demo owner");
}
