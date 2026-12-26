import { asyncHandler } from "../middlewares/asyncHandle.js";
import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/user.js";
import { generateForgetPasswordEmailTemplate } from "../utils/emailTemplates.js";
import crypto from "crypto";
import { generateToken } from "../services/userServices.js";
import { sendEmail } from "../services/emailService.js";

export const regUser = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, level } = req.body;

  if (!name || !email || !password || !role) {
    return next(new ErrorHandler("Please provide all required fields", 400));
  }
  if (!["Student", "Lecturer"].includes(role)) {
    return next(new ErrorHandler("Invalid role", 400));
  }

  // Only students have a level
  let resolvedLevel;
  if (role === "Student") {
    if (!["Undergraduate", "Postgraduate"].includes(level)) {
      return next(
        new ErrorHandler(
          "Please select a level (Undergraduate or Postgraduate)",
          400,
        ),
      );
    }
    resolvedLevel = level;
  }

  let user = await User.findOne({ email });
  if (user) return next(new ErrorHandler("User already exists", 400));

  user = new User({
    name,
    email,
    password,
    role,
    ...(resolvedLevel && { level: resolvedLevel }),
  });
  await user.save();

  await generateToken(user, 201, "User registered successfully", res);
});

export const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password, role, level } = req.body;

  if (!email || !password || !role) {
    return next(new ErrorHandler("Please provide all required fields", 400));
  }

  // Match on level too (only for students)
  const query = { email, role };
  if (role === "Student" && level) query.level = level;

  const user = await User.findOne(query).select("+password");
  if (!user) {
    return next(
      new ErrorHandler("Invalid email, password, role or level", 401),
    );
  }
  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(
      new ErrorHandler("Invalid email, password, role or level", 401),
    );
  }
  await generateToken(user, 200, "User logged in successfully", res);
});

export const getUser = asyncHandler(async (req, res, next) => {
  res.status(200).json({ success: true, user: req.user });
});

export const logout = asyncHandler(async (req, res, next) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, { sessionId: null });
  }
  res
    .status(200)
    .cookie("token", "", {
      expires: new Date(Date.now()),
      httpOnly: true,
      sameSite: "none",
      secure: true,
    })
    .json({ success: true, message: "Logged out successfully" });
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user)
    return next(new ErrorHandler("User not found with this email.", 404));

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${process.env.FRONTEND_URL}/reset-password/?token=${resetToken}`;
  const emailTemplate = generateForgetPasswordEmailTemplate(resetPasswordUrl);

  try {
    await sendEmail({
      to: user.email,
      subject: "APM SYSTEM -🔐 Password Reset Request",
      message: emailTemplate,
    });
    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new ErrorHandler(error.message || "Failed to send email", 500));
  }
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { token } = req.params;
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(
      new ErrorHandler("Reset password token is invalid or has expired.", 400),
    );
  }
  if (!req.body.password || !req.body.confirmPassword) {
    return next(
      new ErrorHandler(
        "Please provide both password and confirm password.",
        400,
      ),
    );
  }
  if (req.body.password !== req.body.confirmPassword) {
    return next(
      new ErrorHandler("Password and confirm password do not match.", 400),
    );
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();
  await generateToken(user, 200, "Password reset successfully", res);
});
