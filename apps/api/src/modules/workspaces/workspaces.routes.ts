import { Router } from "express";
import { createWorkspace, getUserWorkspaces } from "./workspaces.controller";
import { requireAuth } from "../../middlewares/requireAuth";

const router = Router();

// Apply the authentication middleware to all workspace routes
router.use(requireAuth);

router.post("/", createWorkspace);
router.get("/", getUserWorkspaces);

export default router;