import express from "express";

import {
  requestBorrow,
  getAssistantRequests,
  approveBorrow,
  rejectBorrow,
  requestReturn,
  confirmReturn,
  markAsDamaged,
  getMyRequests,
  getMyActiveAssets,
  getStudentHistory,
  getAssistantHistory,
  getStudentDashboard,
  getAssistantDashboard
} from "../controllers/borrowController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
"/request",
authMiddleware,
authorizeRoles("student"),
requestBorrow
);

router.get(
  "/assistant-requests",
  authMiddleware,
  authorizeRoles("assistant"),
  getAssistantRequests
);

router.put(
"/approve/:id",
authMiddleware,
authorizeRoles("admin","assistant"),
approveBorrow
);

router.put(
"/reject/:id",
authMiddleware,
authorizeRoles("admin","assistant"),
rejectBorrow
);

router.put(
"/return-request/:id",
authMiddleware,
authorizeRoles("student"),
requestReturn
);

router.put(
"/confirm-return/:id",
authMiddleware,
authorizeRoles("admin","assistant"),
confirmReturn
);

// ===============================
// STUDENT DASHBOARD ROUTES
// ===============================

router.get(
  "/my-requests",
  authMiddleware,
  authorizeRoles("student"),
  getMyRequests
);

router.get(
  "/my-active",
  authMiddleware,
  authorizeRoles("student"),
  getMyActiveAssets
);

router.put(
  "/damage/:id",
  authMiddleware,
  authorizeRoles("assistant","admin"),
  markAsDamaged
);


// ===============================
// STUDENT DASHBOARD HISTORY
// ===============================

router.get(
  "/student-history",
  authMiddleware,
  authorizeRoles("student"),
  getStudentHistory
);


// ===============================
// assistant DASHBOARD HISTORY
// ===============================
router.get(
  "/assistant-history",
  authMiddleware,
  authorizeRoles("assistant"),
  getAssistantHistory
);


// ===============================
// STUDENT DASHBOARD
// ===============================
router.get(
  "/student-dashboard",
  authMiddleware,
  authorizeRoles("student"),
  getStudentDashboard
);


// ===============================
// ASSISTANT DASHBOARD
// ===============================
router.get(
  "/assistant-dashboard",
  authMiddleware,
  authorizeRoles("assistant"),
  getAssistantDashboard
);


export default router;