import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    PORT: z.string().min(4),
    DB_URL: z.string().url(),
    PLATFORM: z.string(),
    SECRET: z.string(),
    POLKA_KEY: z.string(),
});

const env = envSchema.parse(process.env);

export default env;