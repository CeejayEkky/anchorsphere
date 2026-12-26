import bcrypt from "bcrypt";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Your Name Is Required"],
      trim: true,
      maxLength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email Is Required"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please fill a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      minLength: [8, "Password must be at least 8 characters long"],
    },
    role: {
      type: String,
      default: "Student",
      enum: ["Student", "Lecturer", "Admin"],
    },
    level: {
      type: String,
      enum: ["Undergraduate", "Postgraduate"],
      default: "Undergraduate",
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    sessionId: {
      type: String,
      default: null,
      select: false, // not sent in API responses
    },
    department: { type: String, trim: true, default: null },
    experties: { type: [String], default: [] },
    maxStudents: {
      type: Number,
      default: 10,
      min: [1, "Max students must be at least 1"],
      max: [10, "Max students cannot exceed 10"],
    },
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return; // ← critical return
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.generateToken = function () {
  return jwt.sign(
    { id: this._id, sessionId: this.sessionId },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d", // ← fixed env var
    },
  );
};

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.hasCapacity = function () {
  if (this.role !== "Lecturer") return false;
  return this.assignedStudents.length < this.maxStudents;
};

userSchema.methods.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(20).toString("hex");
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
  return resetToken;
};
const ALLOWED_DOMAINS = {
  Student: "@student.aul.edu.ng",
  Lecturer: "@aul.edu.ng",
  Admin: "@aul.edu.ng",
};

userSchema.pre("validate", function () {
  if (!this.email || !this.role) return;
  const domain = ALLOWED_DOMAINS[this.role];
  if (domain && !this.email.toLowerCase().endsWith(domain)) {
    this.invalidate("email", `Email for ${this.role} must end with ${domain}`);
  }
});

export const User = mongoose.models.User || mongoose.model("User", userSchema);
