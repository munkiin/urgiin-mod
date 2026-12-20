import express from "express";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import userRouter from "./route/user.route.js";
import treeRouter from "./route/tree.route.js";
import personRouter from "./route/person.route.js";
import linkRouter from "./route/link.route.js";
import matchRouter from "./route/match.route.js";

const dir = fileURLToPath(new URL("./.local/", import.meta.url));
let local;
let uri = process.env.MONGODB_URI;
if (!uri) {
  if (process.env.NODE_ENV === "production") throw Error("Set MONGODB_URI and JWT_SECRET");
  const { MongoMemoryServer } = await import("mongodb-memory-server-core");
  mkdirSync(dir + "db", {recursive:true, mode:0o700});
  const key = dir + "session-key";
  try {
    writeFileSync(key, randomBytes(48).toString("hex"), {flag:"wx", mode:0o600});
  } catch (error) { if (error.code !== "EEXIST") throw error; }
  process.env.JWT_SECRET ||= readFileSync(key,"utf8");
  local = await MongoMemoryServer.create({
    instance:{dbPath:dir+"db",storageEngine:"wiredTiger",ip:"127.0.0.1"},
    binary:{version:"8.3.16"}
  });
  uri = local.getUri("kinwood");
}
if (!process.env.JWT_SECRET) throw Error("Set JWT_SECRET");
await mongoose.connect(uri);
const app = express();
app.use(express.json());
app.use("/",userRouter);
app.use("/tree",treeRouter);
app.use("/person",personRouter);
app.use("/link",linkRouter);
app.use("/",matchRouter);
const server=app.listen(Number(process.env.API_PORT || 8081),"127.0.0.1",()=>{
  console.log("Kinwood API ready");
  process.send?.("ready");
});
async function shutdown(){
  server.close();
  await mongoose.disconnect();
  await local?.stop({doCleanup:false});
  process.exit();
}
process.once("SIGINT",shutdown);
process.once("SIGTERM",shutdown);
if(process.send) process.once("disconnect",shutdown);
