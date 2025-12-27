const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { updateUser, deleteUser } = require("../controllers/tenant.controller"); // API 10 & 11

// Update user (API 10)
router.put("/:userId", authMiddleware, updateUser);

// Delete user (API 11)
router.delete("/:userId", authMiddleware, deleteUser);

module.exports = router;