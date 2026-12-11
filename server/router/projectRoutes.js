import express from "express";
import { deleteProjectFile, downloadFile } from "../controllers/projectController.js";
import {
  isAuthenticated,
  isAuthorized,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/:projectId/files/:fileId/download", isAuthenticated, downloadFile);
router.delete(
  "/:projectId/files/:fileId",
  isAuthenticated,
  isAuthorized("Admin"),
  deleteProjectFile,
);

export default router;
