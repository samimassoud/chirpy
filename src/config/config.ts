import env from "./env.js";
import type { MigrationConfig } from "drizzle-orm/migrator";

const migrationConfig: MigrationConfig = {
    migrationsFolder: "src/db/migrations",
};

export type APIConfig = {
    fileserverHits: number;
    platform: string;
    secret: string;
    polkaKey: string;

}

export type DBConfig = {
    dbURL: string;
    migrationConfig: MigrationConfig;
}

export type Config = {
    api: APIConfig;
    db: DBConfig
}

export const config: Config = {
    api: {
        fileserverHits: 0,
        platform: env.PLATFORM,
        secret: env.SECRET,
        polkaKey: env.POLKA_KEY
    },
    db: {
        dbURL: env.DB_URL,
        migrationConfig: migrationConfig
    }
};



