import Borrow from "../models/Borrow.js";
import Asset from "../models/Asset.js";
import User from "../models/User.js";


// ===============================
// STUDENT BORROW REQUEST
// ===============================
export const requestBorrow = async (req, res) => {

  try {

    const { assetId } = req.body;

    // Check asset
    const asset = await Asset.findById(assetId);

    if (!asset) {
      return res.status(404).json({ message: "Asset not found" });
    }

    // Asset already in use
    if (asset.status === "In Use") {
      return res.status(400).json({
        message: "Asset already borrowed"
      });
    }

    // Duplicate request check
    const existingBorrow = await Borrow.findOne({
      assetId,
      status: { $in: ["pending", "approved"] }
    });

    if (existingBorrow) {
      return res.status(400).json({
        message: "Borrow request already exists"
      });
    }

    // Find assistant based on asset category (branch routing)
    const assistant = await User.findOne({
      role: "assistant",
      branch: asset.category,
      approved: true
    });

    if (!assistant) {
      return res.status(404).json({
        message: "No assistant available for this department"
      });
    }

    // Create borrow request
    const borrow = new Borrow({
      assetId,
      studentId: req.user.id,
      assistantId: assistant._id
    });

    await borrow.save();

    res.json({
      message: "Borrow request sent to assistant",
      borrow
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// ASSISTANT APPROVE BORROW
// ===============================
export const approveBorrow = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        message: "Borrow request not found"
      });
    }

    borrow.status = "approved";
    borrow.borrowDate = Date.now();

    await borrow.save();

    // Update asset
    await Asset.findByIdAndUpdate(
      borrow.assetId,
      {
        status: "In Use",
        assignedTo: borrow.studentId
      }
    );

    res.json({
      message: "Borrow approved"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// STUDENT RETURN REQUEST
// ===============================
export const requestReturn = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        message: "Borrow record not found"
      });
    }

    borrow.status = "return-pending";

    await borrow.save();

    res.json({
      message: "Return request sent"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// ASSISTANT CONFIRM RETURN
// ===============================
export const confirmReturn = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        message: "Borrow record not found"
      });
    }

    borrow.status = "returned";
    borrow.returnDate = Date.now();

    await borrow.save();

    // Update asset status
    await Asset.findByIdAndUpdate(
      borrow.assetId,
      {
        status: "Available",
        assignedTo: null
      }
    );

    res.json({
      message: "Asset returned successfully"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// ASSISTANT VIEW PENDING REQUESTS
// ===============================
export const getAssistantRequests = async (req, res) => {

  try {

    const requests = await Borrow.find({
      assistantId: req.user.id,
      status: "pending"
    })
      .populate("assetId","name category location status")
      .populate("studentId","name email branch");

    res.json(requests);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};

// ===============================
// ASSISTANT REJECT BORROW
// ===============================
export const rejectBorrow = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        message: "Borrow request not found"
      });
    }

    // Only pending request can be rejected
    if (borrow.status !== "pending") {
      return res.status(400).json({
        message: "Only pending request can be rejected"
      });
    }

    borrow.status = "rejected";

    await borrow.save();

    res.json({
      message: "Borrow request rejected"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// ===============================
// STUDENT MY REQUESTS
// ===============================
export const getMyRequests = async (req, res) => {

  try {

    const requests = await Borrow.find({
      studentId: req.user.id
    })
    .populate("assetId", "name category status")
    .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// ===============================
// STUDENT ACTIVE ASSETS
// ===============================
export const getMyActiveAssets = async (req, res) => {

  try {

    const active = await Borrow.find({
      studentId: req.user.id,
      status: { $in: ["approved", "return-pending"] }
    })
    .populate("assetId", "name category");

    res.json(active);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// ===============================
// ASSISTANT MARK AS DAMAGED
// ===============================
export const markAsDamaged = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({
        message: "Borrow record not found"
      });
    }

    // Security check (same assistant only)
    if (borrow.assistantId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    // Update borrow
    borrow.status = "damaged";
    borrow.returnDate = Date.now();

    await borrow.save();

    // 👉 EITA TU PACHARITHILA (RIGHT PLACE 🔥)
    await Asset.findByIdAndUpdate(
      borrow.assetId,
      {
        status: "Damaged",
        assignedTo: null
      }
    );

    res.json({
      message: "Asset marked as damaged"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};

// ===============================
// STUDENT HISTORY
// ===============================
export const getStudentHistory = async (req, res) => {

  try {

    const history = await Borrow.find({
      studentId: req.user.id
    })
    .populate("assetId", "name category location")
    .populate("studentId", "name email branch")
    .populate("assistantId", "name branch")
    .sort({ createdAt: -1 });

    const result = history.map(item => {

      let duration = null;

      if (item.borrowDate && item.returnDate) {

        const diffMs = item.returnDate - item.borrowDate;

        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        duration = `${hours}h ${minutes}m`;
      }

      // Date + Time format
      const formatDate = (date) => {
        return new Date(date).toLocaleString();
      };

      return {
        ...item._doc,
        borrowDate: item.borrowDate ? formatDate(item.borrowDate) : null,
        returnDate: item.returnDate ? formatDate(item.returnDate) : null,
        duration
      };

    });

    res.json(result);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};

// ===============================
// ASSISTANT HISTORY
// ===============================
export const getAssistantHistory = async (req, res) => {

  try {

    // Filter (optional)
    const { status } = req.query;

    let filter = {
      assistantId: req.user.id
    };

    if (status) {
      filter.status = status;
    }

    const history = await Borrow.find(filter)
      .populate("assetId", "name category location")
      .populate("studentId", "name email branch")
      .sort({ createdAt: -1 });

    const result = history.map(item => {

      let duration = null;

      if (item.borrowDate && item.returnDate) {
        const diffMs = item.returnDate - item.borrowDate;

        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        duration = `${hours}h ${minutes}m`;
      }

      const formatDate = (date) => {
        return new Date(date).toLocaleString();
      };

      return {
        ...item._doc,
        borrowDate: item.borrowDate ? formatDate(item.borrowDate) : null,
        returnDate: item.returnDate ? formatDate(item.returnDate) : null,
        duration
      };

    });

    res.json(result);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};

// ===============================
// STUDENT DASHBOARD 🔥
// ===============================
export const getStudentDashboard = async (req, res) => {
  try {

    const studentId = req.user.id;

    const totalRequests = await Borrow.countDocuments({
      studentId
    });

    const activeAssets = await Borrow.countDocuments({
      studentId,
      status: { $in: ["approved", "return-pending"] }
    });

    const returned = await Borrow.countDocuments({
      studentId,
      status: "returned"
    });

    const rejected = await Borrow.countDocuments({
      studentId,
      status: "rejected"
    });

    const damaged = await Borrow.countDocuments({
      studentId,
      status: "damaged"
    });

    res.json({
      totalRequests,
      activeAssets,
      returned,
      rejected,
      damaged
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};``

// ===============================
// ASSISTANT DASHBOARD 🔥
// ===============================
export const getAssistantDashboard = async (req, res) => {
  try {

    const assistantId = req.user.id;

    // Total requests handled by assistant
    const totalRequests = await Borrow.countDocuments({
      assistantId
    });

    // Pending
    const pending = await Borrow.countDocuments({
      assistantId,
      status: "pending"
    });

    // Approved (currently given)
    const approved = await Borrow.countDocuments({
      assistantId,
      status: "approved"
    });

    // Return pending
    const returnPending = await Borrow.countDocuments({
      assistantId,
      status: "return-pending"
    });

    // Damaged
    const damaged = await Borrow.countDocuments({
      assistantId,
      status: "damaged"
    });

    res.json({
      totalRequests,
      pending,
      approved,
      returnPending,
      damaged
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};