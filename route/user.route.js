
import { Router } from "express";
import {
  signup,
  login,
} from "../controller/user.controller.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected test route
router.get("/profile", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "You are authenticated!",
    user: req.user,
  });
});

export default router;
