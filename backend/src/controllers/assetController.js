import Asset from "../models/Asset.js";
import { generateQR } from "../utils/generateQR.js";


// ===============================
// ADD ASSET
// ===============================
export const createAsset = async (req, res) => {

  try {

    const asset = new Asset({
      name: req.body.name,
      category: req.body.category,
      location: req.body.location,
      addedBy: req.user.id
    });

    await asset.save();

    const qr = await generateQR(asset._id);

    asset.qrCode = qr;

    await asset.save();

    res.status(201).json(asset);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// GET ALL ASSETS + SUMMARY
// ===============================
export const getAssets = async (req, res) => {

  try {

    const assets = await Asset.find().populate("assignedTo");

    const summary = {};

    assets.forEach(asset => {

      const name = asset.name;

      if (!summary[name]) {

        summary[name] = {
          total: 0,
          available: 0,
          inUse: 0,
          damaged: 0 
        };

      }

      summary[name].total++;

      if (asset.status === "Available") summary[name].available++;

      if (asset.status === "In Use") summary[name].inUse++;

      if (asset.status === "Damaged") summary[name].damaged++;

    });

    // 👇 if summary only required
    if (req.query.type === "summary") {
      return res.json(summary);
    }

    res.json({
      items: assets,
      summary: summary
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// GET SINGLE ASSET
// ===============================
export const getAssetById = async (req, res) => {

  try {

    const asset = await Asset.findById(req.params.id);

    res.json(asset);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// UPDATE ASSET
// ===============================
export const updateAsset = async (req, res) => {

  try {

    const asset = await Asset.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(asset);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// DELETE ASSET
// ===============================
export const deleteAsset = async (req, res) => {

  try {

    await Asset.findByIdAndDelete(req.params.id);

    res.json({ message: "Asset deleted" });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};