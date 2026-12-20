import { UserModel } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

function session(user) {
  return jwt.sign({_id:user._id},process.env.JWT_SECRET,{expiresIn:"7d"});
}
export async function signUp(req,res){
  const {name,email,password}=req.body;
  if(typeof name!=="string" || !name.trim() || typeof email!=="string" || !/^\S+@\S+\.\S+$/.test(email)
    || typeof password!=="string" || password.length<8 || Buffer.byteLength(password)>72)
    return res.status(400).json("Enter a name, valid email and password of at least 8 characters (max 72 bytes).");
  try {
    const user=await UserModel.create({name,email,password:await bcrypt.hash(password,10)});
    res.json(session(user));
  } catch(error){
    if(error.code===11000)return res.status(409).json("Email already registered. Please log in.");
    res.status(500).json("Could not create account.");
  }
}
export async function login(req,res){
  const {email,password}=req.body;
  const user=typeof email==="string" && await UserModel.findOne({email}).select("+password");
  if(!user || typeof password!=="string" || !await bcrypt.compare(password,user.password))
    return res.status(401).json("Incorrect email or password.");
  res.json(session(user));
}
