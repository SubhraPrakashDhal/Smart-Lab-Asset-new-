import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


// =============================
// CREATE USER (REGISTER)
// =============================
export const createUser = async (req, res) => {
  try {

    const { name, email, password, role, mobile, branch } = req.body;

    // check existing email
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // password hash
    const hashedPassword = await bcrypt.hash(password, 10);

    // assistant approval logic
    const approved = role === "assistant" ? false : true;

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      mobile,
      branch,
      approved
    });

    res.status(201).json({
      message:
        role === "assistant"
          ? "Assistant registration submitted. Waiting for admin approval."
          : "User registered successfully",
      user
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// =============================
// LOGIN USER
// =============================
export const loginUser = async (req, res) => {
  try {

    const { email, password } = req.body; 

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // password check
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // assistant approval check
    if (user.role === "assistant" && user.approved === false) {
      return res.status(403).json({
        message: "Assistant approval pending from admin"
      });
    }

    // token generate
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        branch: user.branch
      },
      "secretkey",
      { expiresIn: "1d" }
    );
 
  
    res.status(200).json({
      message: "Login successful",
      token
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// =============================
// GET ALL USERS
// =============================
export const getUsers = async (req, res) => {
  try {

    const users = await User.find();

    res.status(200).json(users);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// =============================
// GET USER BY ID
// =============================
export const getUserById = async (req, res) => {
  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// =============================
// UPDATE USER
// =============================
export const updateUser = async (req, res) => {
  try {

    const { name, email, role, branch, mobile } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, branch, mobile },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// =============================
// DELETE USER
// =============================
export const deleteUser = async (req, res) => {
  try {

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User deleted successfully"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};



// =============================
// ADMIN APPROVE ASSISTANT
// =============================
export const approveAssistant = async (req, res) => {
  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.approved = true;

    await user.save();

    res.json({
      message: "Assistant approved successfully"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};


// =============================
// ADMIN REJECT ASSISTANT
// =============================
export const rejectAssistant = async (req, res) => {
  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔥 Safety check
    if (user.role !== "assistant") {
      return res.status(400).json({
        message: "User is not an assistant"
      });
    }

    // 👉 delete assistant (reject case)
    await user.deleteOne();

    res.json({
      message: "Assistant rejected and removed"
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};


// =============================
// GET PENDING ASSISTANTS
// =============================
export const getPendingAssistants = async (req, res) => {
  try {

    const assistants = await User.find({
      role: "assistant",
      approved: false
    });

    res.json(assistants);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
};