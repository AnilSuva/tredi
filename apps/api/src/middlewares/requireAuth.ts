import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare global{
    namespace Express {
        interface Request {
            userId? : string;
        }
    }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) =>{
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({error: "Unauthorized"});
    }

    try{
        const decode = jwt.verify(token, process.env.JWT_SECRET || "supersecret") as { userId: string};
        req.userId = decode.userId;
        next();
    } catch(error) {
        res.status(401).json({error: "Invalid token"});
    }
};