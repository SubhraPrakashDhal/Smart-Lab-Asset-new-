import mongoose from "mongoose";

const assetSchema = new mongoose.Schema(
{
    name: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["Available", "In Use", "Maintenance", "Damaged"],
        default: "Available"
    },

    qrCode: {
        type: String
    },

    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }

},
{ timestamps: true }
);

export default mongoose.model("Asset", assetSchema);