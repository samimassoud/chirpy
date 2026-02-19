import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    PORT: z.string().min(4)
});

const env = envSchema.parse(process.env);

export default env;