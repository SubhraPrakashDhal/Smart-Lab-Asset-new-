import express from "express";

import {
  getAllAssistants,
  getStudentList,
  getDashboardStats
} from "../controllers/adminController.js";

// reuse existing controllers
import {
  getPendingAssistants,
  approveAssistant,
  rejectAssistant
} from "../controllers/userController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// =============================
// ASSISTANT APIs
// =============================
router.get(
  "/assistants",
  protect,
  authorizeRoles("admin"),
  getAllAssistants
);

router.get(
  "/pending-assistants",
  protect,
  authorizeRoles("admin"),
  getPendingAssistants
);

router.put(
  "/approve-assistant/:id",
  protect,
  authorizeRoles("admin"),
  approveAssistant
);

router.delete(
  "/reject-assistant/:id",
  protect,
  authorizeRoles("admin"),
  rejectAssistant
);


// =============================
// STUDENT LIST
// =============================
router.get(
  "/students",
  protect,
  authorizeRoles("admin"),
  getStudentList
);


// =============================
// ADMIN DASHBOARD
// =============================
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  getDashboardStats
);
export default router;