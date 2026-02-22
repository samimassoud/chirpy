import express from "express";
import env from "./config/env.js";
import { readinessHandler } from "./handlers/healthHandler.js";
import { middlewareLogResponses } from "./middleware/logResponses.js";
import { middlewareMetricInc } from "./middleware/metricsInc.js";
import { requestsCountHandler } from "./handlers/requestsCountHandler.js";
import { resetReqCountHandler } from "./handlers/resetReqCountHandler.js";
import { chirpValidateHandler } from "./handlers/chirpValidateHandler.js";
import { errorHandler } from "./middleware/errorHandling.js";
const app = express();
const PORT = env.PORT;
app.use(middlewareLogResponses);
app.use("/app", middlewareMetricInc, express.static("./src/app"));
app.use(express.json());

app.get("/api/healthz", readinessHandler);
app.get("/admin/metrics", requestsCountHandler);
app.post("/admin/reset", resetReqCountHandler);
app.post("/api/validate_chirp", chirpValidateHandler)

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});