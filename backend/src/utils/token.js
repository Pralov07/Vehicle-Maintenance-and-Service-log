import jwt from "jsonwebtoken";

// Name of the cookie that stores the login token in the browser
export const COOKIE_NAME = "token";

const baseOptions = {
  httpOnly: true, // JavaScript in the browser cannot read the cookie (blocks XSS theft)
  sameSite: "lax", // cookie is not sent on cross-site POSTs (basic CSRF protection)
  secure: process.env.NODE_ENV === "production", // HTTPS only in production
};

// Options used when SETTING the cookie at login (lasts 1 day)
export const cookieOptions = {
  ...baseOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

// Options used when CLEARING the cookie at logout (must match the options used to set it)
export const clearCookieOptions = baseOptions;

// Creates a signed token that only contains the user's id.
// The role is NOT stored in the token: it is read from the database on every
// request, so suspending a user or changing a role takes effect immediately.
export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

// Returns the payload ({ id }) or throws if the token is invalid/expired
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
