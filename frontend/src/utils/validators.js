// Frontend validation. Every function returns an object of { field: "message" }
// (empty object = valid). The backend repeats the same rules, so the browser
// can never be the only line of defence.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const blank = (v) => v === undefined || v === null || String(v).trim() === "";

// Returns an error message if `value` is filled in but not a number >= 0
function numberError(value, label, { integer = false } = {}) {
  if (blank(value)) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return `${label} must be 0 or more`;
  if (integer && !Number.isInteger(n)) return `${label} must be a whole number`;
  return null;
}

// ---------- AUTH ----------
export function validateEmail(email) {
  if (blank(email)) return "Email is required";
  if (!EMAIL_REGEX.test(email.trim())) return "Enter a valid email address";
  return null;
}

export function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  return null;
}

export function validateLogin({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = "Password is required";
  return errors;
}

export function validateRegister({ name, email, password, confirm, accepted }) {
  const errors = {};
  if (blank(name) || name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  else if (name.trim().length > 100) errors.name = "Name must be at most 100 characters";

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (confirm !== password) errors.confirm = "Passwords do not match";
  if (!accepted) errors.terms = "You must accept the Terms & Conditions to continue";
  return errors;
}

// ---------- VEHICLES ----------
export function validateVehicle({ make, model, year, licensePlate, vin, mileage }) {
  const errors = {};
  if (blank(make)) errors.make = "Make is required";
  else if (make.trim().length > 50) errors.make = "Make must be at most 50 characters";

  if (blank(model)) errors.model = "Model is required";
  else if (model.trim().length > 50) errors.model = "Model must be at most 50 characters";

  if (blank(licensePlate)) errors.licensePlate = "License plate is required";
  else if (licensePlate.trim().length > 20) errors.licensePlate = "License plate must be at most 20 characters";

  if (!blank(year)) {
    const y = Number(year);
    if (!Number.isInteger(y) || y < 1900 || y > new Date().getFullYear() + 1) {
      errors.year = `Year must be between 1900 and ${new Date().getFullYear() + 1}`;
    }
  }
  if (!blank(vin) && vin.trim().length > 30) errors.vin = "VIN must be at most 30 characters";

  const mileageError = numberError(mileage, "Mileage", { integer: true });
  if (mileageError) errors.mileage = mileageError;
  return errors;
}

// ---------- SERVICE LOG ----------
export function validateLog({ vehicleId, task, serviceDate, cost, partsCost, laborHours, mileage }) {
  const errors = {};
  if (blank(vehicleId)) errors.vehicleId = "Choose a vehicle";
  if (blank(task)) errors.task = "Task is required";
  else if (task.trim().length > 150) errors.task = "Task must be at most 150 characters";

  if (!blank(serviceDate) && !DATE_REGEX.test(serviceDate)) errors.serviceDate = "Enter a valid date";

  const checks = {
    cost: numberError(cost, "Cost"),
    partsCost: numberError(partsCost, "Parts cost"),
    laborHours: numberError(laborHours, "Labor hours"),
    mileage: numberError(mileage, "Mileage", { integer: true }),
  };
  Object.entries(checks).forEach(([field, message]) => {
    if (message) errors[field] = message;
  });
  return errors;
}

// ---------- GARAGE JOB CARDS ----------
export function validateJob({ vehicleId, task, mechanic, laborHours, laborCost, partsCost }, isUpdate = false) {
  const errors = {};
  if (!isUpdate && blank(vehicleId)) errors.vehicleId = "Choose a vehicle";
  if (blank(task)) errors.task = "Task is required";
  else if (task.trim().length > 150) errors.task = "Task must be at most 150 characters";
  if (!blank(mechanic) && mechanic.trim().length > 100) errors.mechanic = "Mechanic must be at most 100 characters";

  const checks = {
    laborHours: numberError(laborHours, "Labor hours"),
    laborCost: numberError(laborCost, "Labor cost"),
    partsCost: numberError(partsCost, "Parts cost"),
  };
  Object.entries(checks).forEach(([field, message]) => {
    if (message) errors[field] = message;
  });
  return errors;
}

// ---------- CATEGORIES ----------
export function validateCategory({ name }) {
  const errors = {};
  if (blank(name)) errors.name = "Category name is required";
  else if (name.trim().length > 50) errors.name = "Category name must be at most 50 characters";
  return errors;
}

// ---------- REMINDERS ----------
export function validateReminder({ vehicleId, task, dueDate, dueMileage }) {
  const errors = {};
  if (blank(vehicleId)) errors.vehicleId = "Choose a vehicle";
  if (blank(task)) errors.task = "Task is required";
  else if (task.trim().length > 150) errors.task = "Task must be at most 150 characters";

  if (blank(dueDate) && blank(dueMileage)) {
    errors.dueDate = "Give a due date or a due mileage";
  } else if (!blank(dueDate) && !DATE_REGEX.test(dueDate)) {
    errors.dueDate = "Enter a valid date";
  }
  const mileageError = numberError(dueMileage, "Due mileage", { integer: true });
  if (mileageError) errors.dueMileage = mileageError;
  return errors;
}

export function validateReminderDone({ cost, mileage }) {
  const errors = {};
  const costError = numberError(cost, "Cost");
  if (costError) errors.cost = costError;
  const mileageError = numberError(mileage, "Mileage", { integer: true });
  if (mileageError) errors.mileage = mileageError;
  return errors;
}

// ---------- EXPORT ----------
export function validateExportRange({ from, to }) {
  if (from && to && from > to) return "'From' date cannot be after the 'To' date";
  return null;
}
