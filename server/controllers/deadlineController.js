import { asyncHandler } from "../middlewares/asyncHandle.js";
import ErrorHandler from "../middlewares/error.js";
import { Deadline } from "../models/deadline.js";
import { Project } from "../models/project.js";
import { getProjectById } from "../services/projectService.js";

export const createDeadline = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, dueDate } = req.body;

  if (!name || !dueDate) {
    return next(new ErrorHandler("Name and due date are required", 400));
  }

  const project = await getProjectById(id);
  if (!project) return next(new ErrorHandler("Project not found", 404));

  if (project.status === "completed")
    return next(new ErrorHandler("Project is already completed", 400));
  if (project.status !== "approved")
    // ← was comparing object to string
    return next(new ErrorHandler("Project is not approved", 400));

  const deadline = await Deadline.create({
    name,
    dueDate: new Date(dueDate),
    createdBy: req.user._id,
    project: project._id, // ← was project (object)
  });

  await deadline.populate({ path: "createdBy", select: "name email" });

  await Project.findByIdAndUpdate(
    project._id, // ← was project (object)
    { deadline: new Date(dueDate) },
    { new: true, runValidators: true },
  );

  return res.status(201).json({
    success: true,
    message: "Deadline created successfully",
    data: { deadline },
  });
});
