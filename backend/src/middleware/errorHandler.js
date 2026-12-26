// PostgreSQL error codes that mean "the client sent bad data"
//  22P02 invalid text representation (e.g. letters where a number is expected)
//  22007 / 22008 invalid / out-of-range date
//  23502 NOT NULL violation   23503 foreign key violation   23514 CHECK violation
const BAD_DATA_CODES = ["22P02", "22007", "22008", "23502", "23503", "23514"];

// The single place where every error becomes a JSON response.
// Express recognises it as an error handler because it has 4 arguments.
export function errorHandler(err, req, res, next) {
  // Request body was not valid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  // UNIQUE violation (duplicate email, license plate, category name...)
  if (err.code === "23505") {
    return res.status(409).json({ message: "Record already exists" });
  }
  if (BAD_DATA_CODES.includes(err.code)) {
    return res.status(400).json({ message: "Invalid or missing data in request" });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }

  const status = err.status || 500;
  // Only log real server faults, not user mistakes
  if (status >= 500) {
    console.error(err);
  }
  // Never leak internal error details to the client on a 500
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
}
