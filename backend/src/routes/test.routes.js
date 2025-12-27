const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/auth.middleware");
const authorize = require("../middleware/rbac.middleware");

router.get(
  "/admin-only",
  authenticate,
  authorize(["tenant_admin", "super_admin"]),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access granted"
    });
  }
);

module.exports = router;