import express from "express";
import {
createAsset,
getAssets,
getAssetById,
updateAsset,
deleteAsset
} from "../controllers/assetController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createAsset);

router.get("/", authMiddleware, getAssets);

router.get("/:id", authMiddleware, getAssetById);

router.put("/:id", authMiddleware, updateAsset);

router.delete("/:id", authMiddleware, deleteAsset);

export default router;