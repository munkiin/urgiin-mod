import jwt from "jsonwebtoken"
import { UserModel } from "../models/user.model.js";

export const userMiddleware = async (req, res, next) => {
  try {
    const authToken = req.headers.authorization;
    if (!authToken || !authToken.startsWith("Bearer")) {
      return res.status(401).json({ message: "not have token" });
    }

    const token = authToken.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await UserModel.findById(decoded._id);
    if (!user) {
      return res.status(401).json({ message: "not found user" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log("error")
    return res.status(401).json({ message: "Token хүчингүй байна" });
  }
};