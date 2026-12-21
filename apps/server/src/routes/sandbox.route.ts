import { Router } from "express";
import { authentication } from "../middlewares/authentication.middleware";
import { startSandbox } from "../controllers/sandbox/startSandbox.controller";
import { getSandbox } from "../controllers/sandbox/getSandbox.controller";
import { pauseSandbox } from "../controllers/sandbox/pauseSandbox.controller";
import { resumeSandbox } from "../controllers/sandbox/resumeSandbox.controller";
import { deleteSandbox } from "../controllers/sandbox/deleteSandbox.controller";

const route = Router();

route.post("/sandbox/start", authentication, startSandbox);
route.get("/sandbox", authentication, getSandbox);
route.post("/sandbox/:sandboxId", authentication, pauseSandbox);
route.post("/sandbox/:sandboxId", authentication, resumeSandbox);
route.delete("/sandbox/:sandboxId", authentication, deleteSandbox);

export default route;