import { Router } from "express";
import { authentication } from "../middlewares/authentication.middleware";
import { startSandbox } from "../controllers/sandbox/startSandbox.controller";
import { getSandbox } from "../controllers/sandbox/getSandbox.controller";
import { pauseSandbox } from "../controllers/sandbox/pauseSandbox.controller";
import { resumeSandbox } from "../controllers/sandbox/resumeSandbox.controller";
import { deleteSandbox } from "../controllers/sandbox/deleteSandbox.controller";

const route = Router();

route.post("/sandbox/start/:projectId", authentication, startSandbox);
route.post("/sandbox/:projectId/pause", authentication, pauseSandbox);
route.post("/sandbox/:projectId/resume", authentication, resumeSandbox);
route.delete("/sandbox/:projectId", authentication, deleteSandbox);
route.get("/sandbox/:sandboxId", authentication, getSandbox);

export default route;