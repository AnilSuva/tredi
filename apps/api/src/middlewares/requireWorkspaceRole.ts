import { Request, Response, NextFunction } from "express";
import { prisma } from "@tredi/database";
import { WorkspaceRole } from "@tredi/database";

// Extend Express Request again to attach the user's role for the controller to use if needed
declare global {
  namespace Express {
    interface Request {
      workspaceRole?: WorkspaceRole;
    }
  }
}

export const requireWorkspaceRole = (allowedRoles: WorkspaceRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId; // Provided by requireAuth middleware
      const workspaceId = req.params.workspaceId; // Assuming route is like /:workspaceId

      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (!workspaceId) return res.status(400).json({ error: "Workspace ID required" });

      // Check the database for the user's membership in THIS specific workspace
      const membership = await prisma.workspaceMember.findUnique({
        where: {
          userId_workspaceId: { // This leverages the @@unique compound index we designed
            userId: userId,
            workspaceId: workspaceId as string,
          },
        },
      });

      // 1. Is the user actually in the workspace?
      if (!membership) {
        return res.status(403).json({ error: "Forbidden: Not a member of this workspace" });
      }

      // 2. Does the user have one of the allowed roles?
      if (!allowedRoles.includes(membership.role)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }

      // Attach the role to the request in case the controller needs it
      req.workspaceRole = membership.role;
      
      next(); // User is authorized, proceed to the controller
    } catch (error) {
      res.status(500).json({ error: "Internal server error during authorization" });
    }
  };
};