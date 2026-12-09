import { User } from "../models/user.js";
import ErrorHandler from "../middlewares/error.js";
import crypto from "crypto";

export const createUser = async (userData) => {
  const user = new User(userData);
  return await user.save();
};

export const updateUser = async (id, updateData) => {
  const data = { ...updateData };
  delete data.password;              // passwords must go through .save()
  delete data.role;                   // role changes forbidden via update
  return await User.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).select("-password");
};

export const getUserById = async (id) =>
  User.findById(id).select("-password -resetPasswordToken -resetPasswordExpire");

export const deleteUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ErrorHandler("User not found", 404);
  return await user.deleteOne();
};

export const getAllUsers = async () => {
  return User.find({ role: { $ne: "Admin" } })
    .select("-password -resetPasswordToken -resetPasswordExpire")
    .sort({ createdAt: -1 });
};

export const assignSupervisorDirectly = async (studentId, supervisorId) => {
  const [student, supervisor] = await Promise.all([
    User.findOne({ _id: studentId, role: "Student" }),
    User.findOne({ _id: supervisorId, role: "Lecturer" }),
  ]);
  if (!student || !supervisor)
    throw new ErrorHandler("Student or Supervisor not found", 404);
  if (!supervisor.hasCapacity())
    throw new ErrorHandler("Supervisor is at max capacity", 400);

  student.supervisor = supervisorId;
  supervisor.assignedStudents.push(studentId);

  await Promise.all([student.save(), supervisor.save()]);   // ← was Promise.all(a, b)
  return { student, supervisor };
};

export const generateToken = async (user, statusCode, message, res) => {
  // Generate a brand-new session id — invalidates any previous session
  const newSessionId = crypto.randomBytes(32).toString("hex");

  user.sessionId = newSessionId;
  await user.save({ validateBeforeSave: false });

  const token = user.generateToken();      // JWT now carries the new sessionId
  const days = Number(process.env.COOKIE_EXPIRING_DATE) || 7;

  return res
    .status(statusCode)
    .cookie("token", token, {
      expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    })
    .json({ success: true, user, message, token });
};