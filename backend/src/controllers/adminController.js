import User from "../models/User.js";
import Borrow from "../models/Borrow.js";

// =============================
// GET ALL APPROVED ASSISTANTS
// =============================
export const getAllAssistants = async (req, res) => {
  try {

    const assistants = await User.find({
      role: "assistant",
      approved: true
    }).select("name email branch mobile");

    res.json(assistants);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// =============================
// GET STUDENT LIST (CLEAN 🔥)
// =============================
export const getStudentList = async (req, res) => {
  try {

    const data = await Borrow.find()
      .populate("studentId", "name email mobile branch")
      .populate("assistantId", "name branch")
      .populate("assetId", "name category location");

    // 🔥 Clean response for frontend
    const result = data.map(item => ({
      studentName: item.studentId?.name,
      email: item.studentId?.email,
      mobile: item.studentId?.mobile,
      branch: item.studentId?.branch,

      assetName: item.assetId?.name,
      category: item.assetId?.category,
      location: item.assetId?.location,

      assistantName: item.assistantId?.name,
      assistantBranch: item.assistantId?.branch,

      status: item.status,
      borrowDate: item.borrowDate,
      returnDate: item.returnDate
    }));

    res.json(result);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =============================
// ADMIN DASHBOARD STATS 🔥
// =============================
import Asset from "../models/Asset.js";

export const getDashboardStats = async (req, res) => {
  try {

    // Total assistants
    const totalAssistants = await User.countDocuments({
      role: "assistant",
      approved: true
    });

    // Total students
    const totalStudents = await User.countDocuments({
      role: "student"
    });

    // Total assets
    const totalAssets = await Asset.countDocuments();

    

    // In Use assets
    const inUseAssets = await Asset.countDocuments({
      status: "In Use"
    });

    // Damaged assets
    const damagedAssets = await Asset.countDocuments({
      status: "Damaged"
    });

    res.json({
      totalAssistants,
      totalStudents,
      totalAssets,
      inUseAssets,
      damagedAssets
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};