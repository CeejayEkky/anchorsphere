import jwt from "jsonwebtoken";
import { asyncHandler } from "./asyncHandle.js";
import { User } from "../models/user.js";
import ErrorHandler from "./error.js";

export const isAuthenticated = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return next(new ErrorHandler("Please login to access this resource.", 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new ErrorHandler("Invalid or expired session. Please login again.", 401));
  }

  // Must include sessionId to be valid (older tokens without it are rejected)
  if (!decoded.sessionId) {
    return next(
      new ErrorHandler("Session expired. Please login again.", 401)
    );
  }

  const user = await User.findById(decoded.id)
    .select("+sessionId -resetPasswordToken -resetPasswordExpire");

  if (!user) {
    return next(new ErrorHandler("User not found.", 404));
  }

  // THE core check — is this the currently active session?
  if (!user.sessionId || user.sessionId !== decoded.sessionId) {
    return next(
      new ErrorHandler(
        "This account has been logged in from another device. You have been logged out.",
        401
      )
    );
  }

  // Strip sessionId before attaching to req (don't leak it downstream)
  user.sessionId = undefined;
  req.user = user;
  next();
});

export const isAuthorized = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Role: ${req.user.role} is not allowed to access this resource`,
          403,
        ),
      );
    }
    next()
  };
};
