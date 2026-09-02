import { Router } from "express";
import { createBoard } from "./boards.controller";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireWorkspaceRole } from "../../middlewares/requireWorkspaceRole";

// mergeParams allows this router to read params (like :workspaceId) from the parent router
const router = Router({mergeParams: true});

router.use(requireAuth);

router.post("/", 
    requireWorkspaceRole(["OWNER", "ADMIN"]), 
    createBoard
);

export default router;