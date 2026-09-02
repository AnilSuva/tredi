import {z} from "zod";

export const RegisterSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    name: z.string().min(2, "Name must be at least 2 characters"),
});

export const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export const CreateWorkspaceSchema = z.object({
  name: z.string().min(2, "Workspace name must be at least 2 characters").max(50),
  description: z.string().max(255).optional(),
});

export const CreateBoardSchema = z.object({
  name: z.string().min(2, "Board name must be at least 2 characters").max(50),
  description: z.string().max(255).optional()
})


export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateWorkspaceInput = z.infer<typeof CreateWorkspaceSchema>;
export type CreateBoardInput = z.infer<typeof CreateBoardSchema>;