import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema({

  assetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Asset",
    required: true
  },

  issue: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "in-progress", "completed"],
    default: "pending"
  },

  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  scheduledDate: Date,

  completedDate: Date

}, { timestamps: true });

export default mongoose.model("Maintenance", maintenanceSchema);