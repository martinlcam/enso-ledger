import { execSync } from "child_process";

const prodDbUrl = process.env.DATABASE_URL;

if (!prodDbUrl) {
  console.error("DATABASE_URL environment variable not set");
  console.error("Set it to your production database URL before running this script");
  process.exit(1);
}

console.log("Pulling schema from production database...");

try {
  execSync("bunx drizzle-kit pull", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: prodDbUrl },
  });
  console.log("✓ Schema pulled successfully");
} catch (error) {
  console.error("Failed to pull schema:", error);
  process.exit(1);
}
