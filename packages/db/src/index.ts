import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL || "postgresql://enso:enso_dev_password@localhost:5433/enso_ledger";

const client = postgres(connectionString);
export const db = drizzle(client, { schema });
export * from "./schema";
