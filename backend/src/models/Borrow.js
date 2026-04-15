import mongoose from "mongoose";

const borrowSchema = new mongoose.Schema({

  assetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Asset",
    required: true
  },

  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  assistantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  status: {
    type: String,
    enum: ["pending", "approved", "return-pending", "returned", "rejected","damaged"],
    default: "pending"
  },

  requestDate: {
    type: Date,
    default: Date.now
  },

  borrowDate: Date,

  returnDate: Date

}, { timestamps: true });

export default mongoose.model("Borrow", borrowSchema);