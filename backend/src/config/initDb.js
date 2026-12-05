import bcrypt from "bcryptjs";
import { ensureDatabase, testConnection } from "./db.js";
import { DEFAULT_CATEGORIES, DEMO_USERS } from "../data/seedData.js";
import { createUsersTable, countUsers, createUser } from "../models/userModel.js";
import {
  createCategoriesTable,
  countCategories,
  createCategory,
} from "../models/categoryModel.js";
import { createVehiclesTable } from "../models/vehicleModel.js";
import { createServiceLogsTable } from "../models/serviceLogModel.js";
import { createRemindersTable } from "../models/reminderModel.js";
import { createJobsTable } from "../models/jobModel.js";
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

  if (process.env.SEED_DEMO_USERS !== "false" && (await countUsers()) === 0) {
    for (const u of DEMO_USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      await createUser(u.name, u.email, hash, u.role, u.status, u.shopName ?? null);
    }
    console.log("Demo accounts created (owner@demo.com, garage@demo.com, admin@demo.com)");
  }
}
