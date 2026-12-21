import { Router } from "express";
import { authentication } from "../middlewares/authentication.middleware";
import { createProject } from "../controllers/projects/createProject.controller";
import { getAllProjects } from "../controllers/projects/getAllProjects.controller";
import { getOneProject } from "../controllers/projects/getOneProject.controller";
import { updateProject } from "../controllers/projects/updateProject.controller";
import { deleteProject } from "../controllers/projects/deleteProject.controller";

const route = Router();

route.post("/porjects", authentication, createProject);
route.get("/porjects", authentication, getAllProjects);
route.get("/projects/:projectId", authentication, getOneProject);
route.put("/projects/:projectId", authentication, updateProject);
route.delete("/projects/:projectId", authentication, deleteProject);

export default route;