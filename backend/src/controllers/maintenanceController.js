import Maintenance from "../models/Maintenance.js";
import Asset from "../models/Asset.js";


// ===============================
// CREATE MAINTENANCE REQUEST
// ===============================
export const createMaintenance = async (req, res) => {
  try {

    const { assetId, issue, scheduledDate } = req.body;

    const asset = await Asset.findById(assetId);

    if (!asset) {
      return res.status(404).json({ message: "Asset not found" });
    }

    // 🔥 BRANCH CHECK
    if (
      req.user.role === "assistant" &&
      asset.category !== req.user.branch
    ) {
      return res.status(403).json({
        message: "You can only maintain your branch assets"
      });
    }

    const maintenance = new Maintenance({
      assetId,
      issue,
      scheduledDate,
      requestedBy: req.user.id
    });

    await maintenance.save();

    await Asset.findByIdAndUpdate(assetId, {
      status: "Maintenance"
    });

    res.json({
      message: "Maintenance request created",
      maintenance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ===============================
// GET ALL MAINTENANCE
// ===============================
export const getMaintenance = async (req, res) => {
  try {

    const data = await Maintenance.find()
      .populate("assetId", "name category location")
      .populate("requestedBy", "name");

    res.json(data);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ===============================
// UPDATE STATUS
// ===============================
export const updateMaintenanceStatus = async (req, res) => {
  try {

    const maintenance = await Maintenance.findById(req.params.id);

    if (!maintenance) {
      return res.status(404).json({ message: "Not found" });
    }

    const { status } = req.body;

    maintenance.status = status;

    if (status === "completed") {
      maintenance.completedDate = Date.now();

      // Asset back to Available 🔥
      await Asset.findByIdAndUpdate(
        maintenance.assetId,
        { status: "Available" }
      );
    }

    await maintenance.save();

    res.json({
      message: "Maintenance updated",
      maintenance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};