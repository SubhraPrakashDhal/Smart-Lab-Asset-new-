import express from "express";
import {
  createMaintenance,
  getMaintenance,
  updateMaintenanceStatus
} from "../controllers/maintenanceController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();


// CREATE (assistant/admin)
router.post(
  "/",
  authMiddleware,
  authorizeRoles("assistant", "admin"),
  createMaintenance
);


// GET ALL
router.get(
  "/",
  authMiddleware,
  getMaintenance
);


// UPDATE STATUS
router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("assistant", "admin"),
  updateMaintenanceStatus
);

export default router;