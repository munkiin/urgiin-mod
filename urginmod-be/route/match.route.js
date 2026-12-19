import express from "express";
import mongoose from "mongoose";
import { userMiddleware } from "../middleware/user-middleware.js";
import { PersonModel } from "../models/personal.model.js";

const router=express.Router();
const schema=new mongoose.Schema({
  treeId:mongoose.Schema.Types.ObjectId,suggestionId:String,description:String,
  action:String,performedByRole:String,isReverted:{type:Boolean,default:false}
},{timestamps:true});
schema.index({treeId:1,suggestionId:1},{unique:true,partialFilterExpression:{isReverted:false}});
const Decision=mongoose.model("MatchDecision",schema);

async function pending(treeId){
  const people=await PersonModel.find({treeId}).select("fullName birthYear").sort({_id:1}).lean();
  const reviewed=new Set(await Decision.distinct("suggestionId",{treeId,isReverted:false}));
  const groups=new Map(), pairs=[];
  for(const p of people){
    const key=p.fullName.trim().toLowerCase().replace(/\s+/g," ");
    const group=groups.get(key)||[];
    for(const other of group){
      if(other.birthYear && p.birthYear && other.birthYear!==p.birthYear)continue;
      const id=other._id+"-"+p._id;
      if(!reviewed.has(id))pairs.push({_id:id,treeId,sourcePersonId:other,targetPersonId:p,
        reason:"Same name. Review only, both records will be kept.",status:"pending"});
    }
    group.push(p);
    groups.set(key,group);
  }
  return pairs;
}
router.use(userMiddleware,(req,res,next)=>{
  if(!req.user.treeId)return res.sendStatus(403);
  next();
});
router.get("/person/matches",async(req,res)=>res.json(await pending(req.user.treeId)));
router.get("/match/logs",async(req,res)=>res.json(await Decision.find({treeId:req.user.treeId}).sort({createdAt:-1})));
router.use("/match",(req,res,next)=>req.user.role==="admin"?next():res.sendStatus(403));
router.post("/match/revert/:id",async(req,res)=>{
  const log=await Decision.findOneAndUpdate({_id:req.params.id,treeId:req.user.treeId,isReverted:false},{isReverted:true},{new:true});
  if(!log)return res.sendStatus(404);
  res.json(log);
});
router.post("/match/:id/:action",async(req,res)=>{
  const {action,id}=req.params,treeId=req.user.treeId;
  if(!["approve","reject"].includes(action))return res.sendStatus(400);
  const pair=(await pending(treeId)).find(p=>p._id===id);
  if(!pair)return res.sendStatus(404);
  try{
    res.json(await Decision.create({treeId,suggestionId:id,action,performedByRole:"admin",
      description:pair.sourcePersonId.fullName+" • "+(action==="approve"?"Match confirmed":"Match rejected")}));
  }catch(error){if(error.code===11000)return res.sendStatus(409);throw error}
});
export default router;
