const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");

const {
  getTenantDetails,   // API 5
  updateTenant,       // API 6
  listTenants,        // API 7
  addUserToTenant,    // API 8
  listTenantUsers,    // API 9
  updateUser,          // API 10
  deleteUser,          // API 11
  createProject       // API 12
} = require("../controllers/tenant.controller");

/* =========================
   API 5 – Get Tenant Details
========================= */
router.get("/:tenantId", authMiddleware, getTenantDetails);

/* =========================
   API 6 – Update Tenant
========================= */
router.put("/:tenantId", authMiddleware, updateTenant);

/* =========================
   API 7 – List All Tenants
   Only accessible by super_admin
========================= */
router.get("/", authMiddleware, listTenants);

/* =========================
   API 8 – Add User to Tenant
   Only tenant_admin for own tenant
========================= */
router.post("/:tenantId/users", authMiddleware, addUserToTenant);

/* =========================
   API 9 – List Tenant Users
   Only users of this tenant (or super_admin)
========================= */
router.get("/:tenantId/users", authMiddleware, listTenantUsers);

/* =========================
   API 10 – Update User
   Users can update own fullName
   tenant_admin can update role & isActive
========================= */
router.put("/users/:userId", authMiddleware, updateUser);

// API 11 – Delete User
router.delete("/users/:userId", authMiddleware, deleteUser);



// API 12 – Create Project
router.post("/projects", authMiddleware, createProject);

module.exports = router;

