import express from "express";
import userRouter from "./route/user.route.js";
import treeRouter from "./route/tree.route.js";
import personRouter from "./route/person.route.js";
import linkRouter from "./route/link.route.js";
import matchRouter from "./route/match.route.js";

const app = express();
app.use(express.json());
app.use("/",userRouter);
app.use("/tree",treeRouter);
app.use("/person",personRouter);
app.use("/link",linkRouter);
app.use("/",matchRouter);

export default app;
