import { Router } from "express";
import { createWorkspace, getUserWorkspaces, deleteWorkspace } from "./workspaces.controller";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireWorkspaceRole } from "../../middlewares/requireWorkspaceRole";

const router = Router();

// Apply the authentication middleware to all workspace routes
router.use(requireAuth);

router.post("/", createWorkspace);
router.get("/", getUserWorkspaces);

router.delete(
  "/:workspaceId", 
  requireWorkspaceRole(["OWNER"]), 
  deleteWorkspace
);

export default router;