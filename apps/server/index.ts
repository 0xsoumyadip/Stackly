import express from "express";
import FileRoute from "./src/routes/file.route.ts"
import ProjectRoute from "./src/routes/project.route.ts";
import SandboxRoute from "./src/routes/sandbox.route.ts";

const app = express();
const port = process.env.PORT;
app.use(express.json());

app.use("/api/v1", FileRoute);
app.use("/api/v1", ProjectRoute);
app.use("/api/v1", SandboxRoute);

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});