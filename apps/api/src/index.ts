import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// routes import
import authRoutes from  "./modules/auth/auth.routes"
import workspaceRoutes from "./modules/workspaces/workspaces.routes";

const app = express();
const port = process.env.PORT || 3001;


app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);

app.get("/", (req, res) => {
  res.send("Tredi API is running!");
});

app.listen(port, () => console.log(`Server running on port ${port}`));
