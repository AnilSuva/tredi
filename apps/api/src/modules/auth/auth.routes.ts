import { Router } from "express";
import { registerUser, loginUser, logoutUser, getMe } from "./auth.controller";
import { requireAuth } from "../../middlewares/requireAuth";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);


router.get("/me", requireAuth, getMe);

export default router;