import express from "express";
import {
  isAuthenticated,
  isAuthorized,
} from "../middlewares/authMiddleware.js";
import {
  getNotifications,
  markAllAsRead,
  markAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", isAuthenticated, getNotifications);
router.put("/read-all", isAuthenticated, markAllAsRead)
router.put("/:id/read", isAuthenticated, markAsRead);
router.delete("/delete-all", isAuthenticated, deleteAllNotifications)
router.delete("/:id/delete", isAuthenticated, deleteNotification)

export default router;