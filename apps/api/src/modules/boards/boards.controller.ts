import { Request, Response } from "express";
import { prisma } from "@tredi/database";
import { CreateBoardSchema } from "@tredi/shared";

export const createBoard = async (req: Request, res: Response) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const validatedData = CreateBoardSchema.parse(req.body);

    const newBoard = await prisma.board.create({
      data: {
        workspaceId,
        name: validatedData.name,
        description: validatedData.description,
        // Nested Write: Atomically scaffold the default columns
        columns: {
          create: [
            { name: "TODO", position: 1000 },
            { name: "IN PROGRESS", position: 2000 },
            { name: "DONE", position: 3000 },
          ],
        },
        // Since Tredi also includes Discord features, we should scaffold a default channel too!
        channels: {
          create: [
            { name: "general", type: "TEXT", position: 1000 },
          ]
        }
      },
      // Tell Prisma to return the newly created columns and channels in the response
      include: {
        columns: {
          orderBy: { position: 'asc' }
        },
        channels: {
          orderBy: { position: 'asc' }
        }
      },
    });

    res.status(201).json(newBoard);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Failed to create board" });
  }
};