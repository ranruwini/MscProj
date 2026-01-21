import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load server/.env (Windows + OneDrive safe)
const envPath = path.resolve(__dirname, "../.env");

const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error("Failed to load .env:", result.error);
  process.exit(1);
}

console.log(".env loaded from:", envPath);
