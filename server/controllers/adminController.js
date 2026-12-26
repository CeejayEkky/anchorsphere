import { asyncHandler } from "../middlewares/asyncHandle.js";
import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/user.js";
import { Project } from "../models/project.js";
import { SupervisorRequest } from "../models/supervisorReq.js";
import * as userServices from "../services/userServices.js";
import * as projectService from "../services/projectService.js";
import * as notificationService from "../services/notificationService.js";

export const createStudent = asyncHandler(async (req, res, next) => {
  const { name, email, password, department, level, supervisor } = req.body;
  if (!name || !email || !password || !department) {
    return next(new ErrorHandler("Please provide all required fields", 400));
  }
  if (level && !["Undergraduate", "Postgraduate"].includes(level)) {
    return next(new ErrorHandler("Invalid level", 400));
  }
  const user = await userServices.createUser({
    name,
    email,
    password,
    department,
    role: "Student",
    level: level || "Postgraduate",
  });

  if (user.level === "Undergraduate" && supervisor) {
    const sup = await User.findById(supervisor);
    if (!sup || sup.role !== "Lecturer") {
      return next(new ErrorHandler("Invalid supervisor selected", 400));
    }
    if (!sup.hasCapacity()) {
      return next(new ErrorHandler("Supervisor is at max capacity", 400));
    }

    // Stub project — pre-approved since it's not a proposal
    const project = await projectService.createProject({
      student: user._id,
      title: "Pending Topic",
      description: "Undergraduate project (supervisor assigned).",
      status: "approved",
      supervisor: sup._id,
    });

    user.supervisor = sup._id;
    user.project = project._id;
    sup.assignedStudents.push(user._id);
    await Promise.all([user.save(), sup.save()]);

    await notificationService.notifyUser(
      sup._id,
      `${user.name} has been assigned to you as an undergraduate student.`,
      "general",
      "/lecturer/assigned-students",
      "low",
    );
    await notificationService.notifyUser(
      user._id,
      `Your supervisor ${sup.name} has been assigned to you.`,
      "general",
      "/student",
      "low",
    );
  }

  res.status(201).json({
    success: true,
    message: "Student created successfully",
    data: { user },
  });
});

export const updateStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  delete updateData.role; // prevents role update

  const user = await userServices.updateUser(id, updateData);
  if (!user) {
    return next(new ErrorHandler("Student not found", 404));
  }
  res.status(200).json({
    success: true,
    message: "Student updated successfully",
    data: { user },
  });
});

export const deleteStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const user = await userServices.getUserById(id);
  if (!user) {
    return next(new ErrorHandler("Student not found", 404));
  }

  if (user.role !== "Student") {
    return next(new ErrorHandler("User is not a student", 400));
  }

  await userServices.deleteUser(id);
  res.status(200).json({
    success: true,
    message: "Student deleted successfully",
  });
});

export const createTeacher = asyncHandler(async (req, res, next) => {
  const { name, email, password, department, maxStudents, experties } =
    req.body;
  if (
    !name ||
    !email ||
    !password ||
    !department ||
    !maxStudents ||
    !experties
  ) {
    return next(new ErrorHandler("Please provide all required fields", 400));
  }
  const user = await userServices.createUser({
    name,
    email,
    password,
    department,
    maxStudents,
    experties: Array.isArray(experties)
      ? experties
      : typeof experties === "string" && experties.trim() !== ""
        ? experties.split(",").map((s) => s.trim())
        : [],
    role: "Lecturer",
  });
  res.status(201).json({
    success: true,
    message: "Lecturer created successfully",
    data: { user },
  });
});

export const updateTeacher = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  delete updateData.role; // prevents role update

  const user = await userServices.updateUser(id, updateData);
  if (!user) {
    return next(new ErrorHandler("Lecturer not found", 404));
  }
  res.status(200).json({
    success: true,
    message: "Lecturer updated successfully",
    data: { user },
  });
});

export const deleteTeacher = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const user = await userServices.getUserById(id);
  if (!user) {
    return next(new ErrorHandler("Lecturer not found", 404));
  }

  if (user.role !== "Lecturer") {
    return next(new ErrorHandler("User is not a lecturer", 400));
  }

  await userServices.deleteUser(id);
  res.status(200).json({
    success: true,
    message: "Lecturer deleted successfully",
  });
});

export const getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await userServices.getAllUsers();
  res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    data: { users },
  });
});

export const getAllProjects = asyncHandler(async (req, res, next) => {
  const projects = await projectService.getAllProjects();
  res.json({
    success: true,
    message: "Projects fetched successfully",
    data: { projects },
  });
});
export const getDashboardStats = asyncHandler(async (req, res, next) => {
  const [
    totalStudents,
    totalTeachers,
    totalProjects,
    pendingRequests,
    completedProjects,
    pendingProjects,
  ] = await Promise.all([
    User.countDocuments({ role: "Student" }),
    User.countDocuments({ role: "Lecturer" }),
    Project.countDocuments(),
    SupervisorRequest.countDocuments({ status: "pending" }),
    Project.countDocuments({ status: "completed" }),
    Project.countDocuments({ status: "pending" }),
  ]);

  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  const nearingDeadlines = await Project.countDocuments({
    deadline: {
      $gte: new Date(), // Must be in the future
      $lte: threeDaysFromNow, // But within the next 3 days
    },
  });

  res.status(200).json({
    success: true,
    message: "Admin Dashboard stats fetched",
    data: {
      stats: {
        totalStudents,
        totalTeachers,
        totalProjects,
        pendingRequests,
        completedProjects,
        pendingProjects,
        nearingDeadlines,
      },
    },
  });
});
export const assignSupervisor = asyncHandler(async (req, res, next) => {
  const { studentId, supervisorId } = req.body;
  if (!studentId || !supervisorId) {
    return next(
      new ErrorHandler("Student ID and Supervisor ID are required", 400),
    );
  }

  const student = await User.findById(studentId);
  if (!student) return next(new ErrorHandler("Student not found", 404));

  const project = await Project.findOne({ student: studentId });
  if (!project) return next(new ErrorHandler("Project not found", 404));

  if (project.supervisor !== null) {
    return next(new ErrorHandler("Supervisor already assigned", 400));
  }

  // UG bypasses "approved" requirement
  const isUG = student.level === "Undergraduate";
  if (!isUG && project.status !== "approved") {
    return next(new ErrorHandler("Project not approved yet", 400));
  }

  const { student: s, supervisor } =
    await userServices.assignSupervisorDirectly(studentId, supervisorId);

  project.supervisor = supervisor._id;
  if (isUG && project.status === "pending") project.status = "approved"; // auto-approve UG
  await project.save();

  await notificationService.notifyUser(
    studentId,
    `You have been assigned a supervisor ${supervisor.name}`,
    "approval",
    "/student",
    "low",
  );
  await notificationService.notifyUser(
    supervisorId,
    `The student ${s.name} has been assigned to you.`,
    "general",
    "/lecturer/assigned-students",
    "low",
  );

  res
    .status(200)
    .json({
      success: true,
      message: "Supervisor assigned successfully",
      data: { student: s, supervisor },
    });
});

export const getProject = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  const project = await projectService.getProjectById(id);

  if (!project) {
    return next(new ErrorHandler("Project not found", 404));
  }

  const userRole = (user.role || "").toLowerCase();
  const userId = user._id?.toString() || user.id;
  const hasAccess =
    userRole === "admin" ||
    project.student._id.toString() === userId ||
    (project.supervisor && project.supervisor._id.toString() === userId);

  if (!hasAccess) {
    return next(new ErrorHandler("Not authorized to fetch project", 403));
  }

  return res.status(200).json({
    success: true,
    data: { project },
  });
});

export const updateProjectStatus = async (req, res, next) => {
  const { id } = req.params;
  const updatedData = req.body;
  const user = req.user;

  const project = await projectService.getProjectById(id);

  if (!project) {
    return next(new ErrorHandler("Project not found", 404));
  }

  const userRole = (user.role || "").toLowerCase();
  const userId = user._id?.toString() || user.id;
  const hasAccess =
    userRole === "admin" ||
    project.student._id.toString() === userId ||
    (project.supervisor && project.supervisor._id.toString() === userId);

  if (!hasAccess) {
    return next(
      new ErrorHandler("Not authorized to update project status", 403),
    );
  }

  const updatedProject = await projectService.updateProject(id, updatedData);

  return res.status(200).json({
    success: true,
    message: "Project status updated sucessfully",
    data: { project: updatedProject },
  });
};
