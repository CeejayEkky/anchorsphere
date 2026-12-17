import { Project } from "../models/project.js";
import ErrorHandler from "../middlewares/error.js";

export const getProjectByStudent = async (studentId) =>
  Project.findOne({ student: studentId }).sort({ createdAt: -1 });

export const createProject = async (data) => {
  const project = new Project(data);
  await project.save();
  return project;
};

export const getProjectById = async (id) => {
  const project = await Project.findById(id)
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .populate("feedback.supervisorId", "name email");
  if (!project) throw new ErrorHandler("Project not found", 404);
  return project;
};

export const addFilesToProject = async (projectId, files) => {
  const project = await Project.findById(projectId);
  if (!project) throw new ErrorHandler("Project not found", 404);

  const metadata = files.map((f) => ({
    fileType: f.mimetype,
    fileUrl: f.path,
    originalName: f.originalname,
    size: f.size,
    uploadedAt: new Date(),
  }));
  project.files.push(...metadata);
  await project.save();
  return project;
};

export const getAllProjects = async (filters = {}) => {
  return Project.find(filters)                       // ← now accepts filters
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .sort({ createdAt: -1 });
};

export const getProjectsBySupervisor = async (supervisorId) =>
  getAllProjects({ supervisor: supervisorId });       // ← was unfiltered

export const markComplete = async (projectId) => {
  const project = await Project.findByIdAndUpdate(
    projectId,
    { status: "completed" },
    { new: true, runValidators: true }
  )
    .populate("student", "name email")
    .populate("supervisor", "name email");
  if (!project) throw new ErrorHandler("Project not found", 404);
  return project;
};

export const addFeedback = async (projectId, supervisorId, message, title, type) => {
  const project = await Project.findById(projectId);
  if (!project) throw new ErrorHandler("Project not found", 404);
  project.feedback.push({ supervisorId, message, title, type });
  await project.save();
  const latest = project.feedback[project.feedback.length - 1];
  return { project, latestFeedback: latest };
};

export const updateProject = async (id, data) => {
  const project = await Project.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  })
    .populate("student", "name email")
    .populate("supervisor", "name email");
  if (!project) throw new ErrorHandler("Project not found", 404);
  return project;
};