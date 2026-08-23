import { Request, Response } from "express";
import { prisma } from "@tredi/database";
import { RegisterSchema } from "@tredi/shared";
import { LoginSchema } from "@tredi/shared";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const registerUser = async (req: Request, res: Response) => {
    try {
        // 1. Validate the request body against the shared schema
        const validatedData = RegisterSchema.parse(req.body);

        // 2. Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (existingUser) {
            return res.status(400).json({ error: "Email already in use" });
        }

        // 3. Hash password and create user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(validatedData.password, salt);

        const user = await prisma.user.create({
            data: {
                email: validatedData.email,
                passwordHash: hashedPassword,
                name: validatedData.name,
            },
        });

        // 4. Generate JWT
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET || "supersecret",
            { expiresIn: "7d" }
        );

        // 5. Send HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        // Don't send the password hash back!
        res.status(201).json({ id: user.id, email: user.email, name: user.name });

    } catch (error) {
        res.status(400).json({ error: "Validation failed or server error" });
    }
};

export const loginUser = async (req: Request, res: Response) => {
    try {
        const validatedData = LoginSchema.parse(req.body);

        const user = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (!user || !user.passwordHash) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const isPasswordValid = await bcrypt.compare(validatedData.password, user.passwordHash);

        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET || "supersecret",
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({ id: user.id, email: user.email, name: user.name });

    } catch (error) {
        console.error(error);
        res.status(400).json({ error: "Validation failed or server error" });
    }
}

export const logoutUser = (req: Request, res: Response) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });
    res.status(200).json({ message: "Logged out successfully" });
};

export const getMe = async (req: Request, res: Response) => {
    try {
        // req.userId is injected by your requireAuth middleware
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { id: true, email: true, name: true, avatarUrl: true } // Don't select passwordHash
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
};

