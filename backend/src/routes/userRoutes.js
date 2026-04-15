    import express from "express";

    import {
    createUser,
    getUsers,
    getUserById,
    deleteUser,
    updateUser,
    loginUser,
    approveAssistant,
    getPendingAssistants,
    rejectAssistant
    } from "../controllers/userController.js";

    import protect from "../middleware/authMiddleware.js";
    import authorizeRoles from "../middleware/roleMiddleware.js";

    const router = express.Router();


    // =============================
    // REGISTER
    // =============================
    router.post("/create", createUser);


    // =============================
    // LOGIN
    // =============================
    router.post("/login", loginUser);


    // =============================
    // GET ALL USERS (ADMIN)
    // =============================
    router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getUsers
    );


    // =============================
    // GET PENDING ASSISTANTS (ADMIN)
    // =============================
    router.get(
    "/pending-assistants",
    protect,
    authorizeRoles("admin"),
    getPendingAssistants
    );


    // =============================
    // APPROVE ASSISTANT (ADMIN)
    // =============================
    router.put(
    "/approve-assistant/:id",
    protect,
    authorizeRoles("admin"),
    approveAssistant
    );

    // =============================
    // REJECT ASSISTANT (ADMIN)
    // =============================
    router.delete(
    "/reject-assistant/:id",
    protect,
    authorizeRoles("admin"),
    rejectAssistant
    );

    // =============================
    // GET SINGLE USER
    // =============================
    router.get(
    "/:id",
    protect,
    getUserById
    );


    // =============================
    // UPDATE USER
    // =============================
    router.put(
    "/:id",
    protect,
    updateUser
    );


    // =============================
    // DELETE USER (ADMIN)
    // =============================
    router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteUser
    );

    export default router;