import express from "express";
import {
  isAuthenticated,
  isAuthorized,
} from "../middlewares/authMiddleware.js";
import {
  acceptRequest,
  addFeedback,
  downloadFile,
  getAssignedStudents,
  getRequests,
  getTeacherDashboardStats,
  markComplete,
  rejectRequest,
  getFiles,
} from "../controllers/teacherController.js";

const router = express.Router();

router.get(
  "/fetch-dashboard-stats",
  isAuthenticated,
  isAuthorized("Lecturer"),
  getTeacherDashboardStats,
);

router.get("/requests", isAuthenticated, isAuthorized("Lecturer"), getRequests);

router.put(
  "/requests/:requestId/accept",
  isAuthenticated,
  isAuthorized("Lecturer"),
  acceptRequest,
);

router.put(
  "/requests/:requestId/reject",
  isAuthenticated,
  isAuthorized("Lecturer"),
  rejectRequest,
);

router.post(
  "/feedback/:projectId",
  isAuthenticated,
  isAuthorized("Lecturer"),
  addFeedback,
);

router.post(
  "/mark-complete/:projectId",
  isAuthenticated,
  isAuthorized("Lecturer"),
  markComplete,
);

router.get(
  "/assigned-students",
  isAuthenticated,
  isAuthorized("Lecturer"),
  getAssignedStudents,
);

router.get(
  "/download/:projectId/:fileId",
  isAuthenticated,
  isAuthorized("Lecturer"),
  downloadFile,
);

router.get("/files", isAuthenticated, isAuthorized("Lecturer"), getFiles);

export default router;
