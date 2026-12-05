// An error that carries an HTTP status code. Throw it anywhere in a
// controller; errorHandler.js turns it into a JSON response.
//   throw new AppError("Vehicle not found", 404);
export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}
