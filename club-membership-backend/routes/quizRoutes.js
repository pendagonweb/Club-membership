import express from "express";
import adminAuth from "../middleware/adminauth.js";
import requirePermission from "../middleware/requirePermission.js";
import {
  getQuizQuestions,
  checkQuizEligibility,
  submitQuizAttempt,
  getAllQuizAttempts,
  deleteQuizAttempt,
} from "../controller/quizController.js";

const router = express.Router();

// Public quiz endpoints
router.get("/vijay-diwas", getQuizQuestions);
router.post("/vijay-diwas/check", checkQuizEligibility);
router.post("/vijay-diwas/submit", submitQuizAttempt);

// Admin endpoints
router.get(
  "/admin/attempts",
  adminAuth,
  requirePermission("quiz"),
  getAllQuizAttempts,
);
router.delete(
  "/admin/attempts/:id",
  adminAuth,
  requirePermission("quiz"),
  deleteQuizAttempt,
);

export default router;
