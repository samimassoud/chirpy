import env from "./env";

export type APIConfig = {
    fileserverHits: number;
    dbURL: string;
}

export const config: APIConfig = {
    fileserverHits: 0,
    dbURL: env.DB_URL
};