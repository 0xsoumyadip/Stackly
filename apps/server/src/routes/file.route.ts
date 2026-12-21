import { Router } from "express";
import { authentication } from "../middlewares/authentication.middleware";
import { createFile } from "../controllers/file/createFile.controller";
import { getAllFiles } from "../controllers/file/getAllFiles.controller";
import { getOneFile } from "../controllers/file/getOneFile.controller";
import { updateFile } from "../controllers/file/update.controller";
import { deleteFile } from "../controllers/file/deleteFile.controller";

const route = Router();

route.post("/project/:projectId/files", authentication, createFile);
route.get("/porject/:projectId/files", authentication, getAllFiles);
route.get("/project/:projectId/files/:fileId", authentication, getOneFile);
route.put("/project/:projectId/files/:fileId", authentication, updateFile);
route.delete("/project/:projectId/files/:fileId", authentication, deleteFile);

export default route;