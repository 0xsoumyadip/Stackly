import express from "express";
import FileRoute from "./src/routes/file.route.ts"
import ProjectRoute from "./src/routes/project.route.ts";
import SandboxRoute from "./src/routes/sandbox.route.ts";
import { createServer } from "node:http"
import { terminalConnection } from "@repo/ws";
import cors from "cors";

const app = express();
const port = process.env.PORT;
app.use(express.json());
const server = createServer(app);
terminalConnection(server);

app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "UPDATE", "DELETE"],
    credentials: true
}));

app.use("/api/v1", FileRoute);
app.use("/api/v1", ProjectRoute);
app.use("/api/v1", SandboxRoute);

server.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});