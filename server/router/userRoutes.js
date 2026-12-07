import express from "express";
import multer from "multer";
import {
  regUser,
  loginUser,
  getUser,
  forgotPassword,
  resetPassword,
  logout,
} from "../controllers/authController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", regUser);
router.post("/login", loginUser);
router.get("/me", isAuthenticated, getUser);
router.get("/logout", isAuthenticated, logout);
router.post("/password/forgot", forgotPassword);
router.put("/password/reset/:token", resetPassword);

export default router;