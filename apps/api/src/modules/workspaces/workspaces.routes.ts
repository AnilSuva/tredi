import { Router } from "express";
import { createWorkspace, getUserWorkspaces, deleteWorkspace } from "./workspaces.controller";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireWorkspaceRole } from "../../middlewares/requireWorkspaceRole";
import boardRoutes from "../boards/boards.routes";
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

router.use("/:workspaceId/boards", boardRoutes);

export default router;