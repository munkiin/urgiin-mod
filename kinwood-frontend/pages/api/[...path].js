// Serves the Express API under /api on Vercel (and in any `next start` with MONGODB_URI).
// Locally `npm run dev` proxies /api to the separate API on :8081 instead (next.config.js).
import express from "express";
import mongoose from "mongoose";
import app from "../../server/app.js";

export const config = { api: { bodyParser: false, externalResolver: true } };

const root = express();
root.use("/api", app);

let connecting;
function connect() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    throw Error("Set MONGODB_URI and JWT_SECRET in the environment variables");
  }
  connecting ||= mongoose.connect(process.env.MONGODB_URI).catch((error) => {
    connecting = undefined;
    throw error;
  });
  return connecting;
}

export default async function handler(req, res) {
  try {
    await connect();
  } catch (error) {
    console.error("API start failed:", error.message);
    return res.status(500).json({ message: error.message });
  }
  return root(req, res);
}
