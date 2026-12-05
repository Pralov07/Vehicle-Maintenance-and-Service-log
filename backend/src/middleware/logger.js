// Prints every request in the terminal, e.g.  [2026-10-06T10:00:00.000Z] GET /api/owner/vehicles
export function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
}
