import express from "express";
import env from "./config/env.js";
import { readinessHandler } from "./handlers/healthHandler.js";
const app = express();
const PORT = env.PORT;

app.use("/app", express.static("./src/app"))
app.get("/healthz", readinessHandler);
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});