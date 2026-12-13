import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import connectCloudinary from "./config/cloudinary.js";
import bcrypt from "bcryptjs";

import Admin from "./models/Admin.js";
import adminManagementRoutes from "./routes/adminManagementRoutes.js";

import authRoutes from "./routes/authroutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import membershipCardRoute from "./routes/membershipCard.js";
import memberAuthRoutes from "./routes/memberAuth.js";
import juniorRoutes from "./routes/juniorRoutes.js";
import panelRoutes from "./routes/panelRoutes.js";
import voteRoutes from "./routes/voteRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import logoRouter from "./routes/logoRoutes.js";
import playerRoutes from "./routes/playerRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";

dotenv.config();

const app = express();

/* DB Connection */
if (!mongoose.connection.readyState) {
  mongoose.set("bufferCommands", false);
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000, // fail fast instead of hanging on cold starts
    maxPoolSize: 10,
  });
  console.log("✅ MongoDB connected");
}

async function ensureSuperAdmin() {
  const count = await Admin.countDocuments();
  if (count === 0) {
    const username = process.env.ADMIN_USERNAME || "superadmin";
    const password = process.env.ADMIN_PASSWORD || "ChangeMe@123";
    const hashed = await bcrypt.hash(password, 10);
    await Admin.create({ username, password: hashed, name: "Super Admin", role: "superadmin" });
    console.log(`🌟 Seeded initial superadmin "${username}" — log in and change the password.`);
  }
}
await ensureSuperAdmin();

/* Cloudinary */
connectCloudinary();

/* CORS */
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://kingstareriyapady.club",
      "https://membership-front.vercel.app",
    ],
    credentials: true,
    maxAge: 86400, // cache preflight OPTIONS response for 24h  big win for authed routes
  }),
);

/* Body parsers */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Routes */
app.use("/api/auth", authRoutes);
app.use("/api/member", memberAuthRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/juniors", juniorRoutes);
app.use("/api", membershipCardRoute);
app.use("/api/panels", panelRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api", activityRoutes);
app.use("/api", galleryRoutes); // moved from activityRoutes.js to avoid circular import
app.use("/api/logo", logoRouter); // public GET
app.use("/api/players", playerRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/admin-management", adminManagementRoutes);
app.get("/", (req, res) => {
  res.send("✅ Club Membership API running");
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`✅ Server running on port ${process.env.PORT || 5000}`);
});

export default app;
