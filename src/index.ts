import express from "express";
import env from "./config/env.js";
import { readinessHandler } from "./handlers/healthHandler.js";
import { middlewareLogResponses } from "./middleware/logResponses.js";
import { middlewareMetricInc } from "./middleware/metricsInc.js";
import { requestsCountHandler } from "./handlers/requestsCountHandler.js";
import { resetReqCountHandler } from "./handlers/resetReqCountHandler.js";
import { chirpValidateHandler } from "./handlers/chirpValidateHandler.js";
import { errorHandler } from "./middleware/errorHandling.js";
import { userCreationHandler } from "./handlers/userCreationHandler.js";
import { chirpCreationHandler } from "./handlers/chirpCreationHandler.js";
import { getChripHandler, getChripsHandler } from "./handlers/getChirpsHandler.js";
import { userLoginHandler } from "./handlers/loginHandler.js";
import { refreshTokenHandler } from "./handlers/refreshTokenHandler.js";
import { revokeRefreshTokenHandler } from "./handlers/revokeRefreshTokenHandler.js";
import { updateUserHandler } from "./handlers/updateUserHandler.js";
import { deleteChirpHandler } from "./handlers/deleteChirpHandler.js";
import { chirpyRedHandler } from "./handlers/chirpyRedHandler.js";

const app = express();
const PORT = env.PORT;
app.use(middlewareLogResponses);
app.use("/app", middlewareMetricInc, express.static("./src/app"));
app.use(express.json());

app.get("/api/healthz", readinessHandler);
app.get("/admin/metrics", requestsCountHandler);
app.get("/api/chirps", getChripsHandler);
app.get("/api/chirps/:chirpId", getChripHandler)

app.post("/admin/reset", resetReqCountHandler);
app.post("/api/validate_chirp", chirpValidateHandler)
app.post("/api/users", userCreationHandler);
app.post("/api/chirps", chirpCreationHandler);
app.post("/api/login", userLoginHandler)
app.post("/api/refresh", refreshTokenHandler)
app.post("/api/revoke", revokeRefreshTokenHandler)
app.post("/api/polka/webhooks", chirpyRedHandler)

app.put("/api/users", updateUserHandler)

app.delete("/api/chirps/:chirpId", deleteChirpHandler);

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});