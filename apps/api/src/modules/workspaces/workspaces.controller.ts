import { Request, Response } from "express";
import { prisma } from "@tredi/database";
import { CreateWorkspaceSchema } from "@tredi/shared";

export const createWorkspace = async (req: Request, res: Response) => {
  try {
    // 1. Validate the payload
    const validatedData = CreateWorkspaceSchema.parse(req.body);
    
    // Ensure requireAuth middleware actually attached the userId
    const userId = req.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    // 2. Execute a Prisma Transaction
    const newWorkspace = await prisma.$transaction(async (tx) => {
      
      // A. Create the actual Workspace
      const workspace = await tx.workspace.create({
        data: {
          name: validatedData.name,
          description: validatedData.description,
        },
      });

      // B. Create the Membership record and assign the OWNER role
      await tx.workspaceMember.create({
        data: {
          userId: userId,
          workspaceId: workspace.id,
          role: "OWNER", 
        },
      });

      return workspace;
    });

    res.status(201).json(newWorkspace);
    
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Failed to create workspace" });
  }
};

export const getUserWorkspaces = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    // Fetch memberships for this user, and include the associated Workspace data
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: true,
      },
      orderBy: { joinedAt: "asc" }
    });

    // Map the result to return a clean array of workspaces with the user's role attached
    const workspaces = memberships.map(member => ({
      ...member.workspace,
      myRole: member.role
    }));

    res.status(200).json(workspaces);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch workspaces" });
  }
};

export const deleteWorkspace = async (req: Request, res: Response) => {
  try {
    const { workspaceId } = req.params;

    // Thanks to our onDelete: Cascade setup in Prisma, this single command 
    // will delete the Workspace AND all associated Boards, Channels, and Tasks.
    await prisma.workspace.delete({
      where: { id: workspaceId as string },
    });

    res.status(200).json({ message: "Workspace deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete workspace" });
  }
};