// Vercel Function: the Express API under /api (see vercel.json rewrite).
import express from "express";
import mongoose from "mongoose";
import app from "../server/app.js";

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  throw Error("Set MONGODB_URI and JWT_SECRET in the Vercel project's Environment Variables");
}

const root = express();
root.use("/api", app);

// Reuse one connection across warm invocations.
let connecting;
export default async function handler(req, res) {
  connecting ||= mongoose.connect(process.env.MONGODB_URI).catch((error) => {
    connecting = undefined;
    throw error;
  });
  await connecting;
  return root(req, res);
}
