import * as projectService from "../services/projectService.js";
import * as fileServices from "../services/fileService.js";
import { asyncHandler } from "../middlewares/asyncHandle.js";
import ErrorHandler from "../middlewares/error.js";
import fs from "fs";

export const downloadFile = asyncHandler(async (req, res, next) => {
  const { projectId, fileId } = req.params;
  const user = req.user;

  const project = await projectService.getProjectById(projectId);
  if (!project) return next(new ErrorHandler("Project not found", 404));

  const userRole = (user.role || "").toLowerCase();
  const userId = user._id?.toString() || user.id;
  const hasAccess =
    userRole === "admin" ||
    project.student._id.toString() === userId ||
    (project.supervisor && project.supervisor._id.toString() === userId);

  if (!hasAccess) {
    return next(
      new ErrorHandler(
        "Not authorized to download files from this project",
        403,
      ),
    );
  }

  const file = project.files.id(fileId);
  if (!file) {
    return next(new ErrorHandler("File not found", 404));
  }

  fileServices.streamDownload(file.fileUrl, res, file.originalName);
});

export const deleteProjectFile = asyncHandler(async (req, res, next) => {
  const { projectId, fileId } = req.params;
  const project = await projectService.getProjectById(projectId);

  if (!project) {
    return next(new ErrorHandler("Project not found", 404));
  }

  // Authorization: admin only (or use isAuthorized in route — see step 4)
  const userRole = (req.user.role || "").toLowerCase();
  if (userRole !== "admin") {
    return next(new ErrorHandler("Not authorized to delete files", 403));
  }

  const fileIndex = project.files.findIndex(
    (f) => f._id.toString() === fileId
  );
  if (fileIndex === -1) {
    return next(new ErrorHandler("File not found", 404));
  }

  const file = project.files[fileIndex];

  // 1. Try deleting from disk — ignore errors if the file is already gone
  try {
    if (file.fileUrl && fs.existsSync(file.fileUrl)) {
      fs.unlinkSync(file.fileUrl);
    }
  } catch (err) {
    console.error("Disk delete failed (continuing):", err.message);
  }

  // 2. Remove from DB
  project.files.splice(fileIndex, 1);
  await project.save();

  res.status(200).json({
    success: true,
    message: "File deleted successfully",
  });
});