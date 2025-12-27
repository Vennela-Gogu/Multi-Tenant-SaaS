const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");

const {
  createProject,
  listProjects,     // API 13
  updateProject,    // API 14
  deleteProject,    // API 15
} = require("../controllers/project.controller");
const { createTask } = require("../controllers/task.controller")

router.get("/", authMiddleware, listProjects);
router.put("/:projectId", authMiddleware, updateProject);
router.delete("/:projectId", authMiddleware, deleteProject);
router.post("/:projectId/tasks", authMiddleware, createTask);

module.exports = router;