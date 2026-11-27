import app from "./app.js";
import { connectDB } from "./config/db.js";

if (!process.env.JWT_SECRET) {
  console.error("[config] JWT_SECRET is required. Copy server/.env.example to server/.env.");
  process.exit(1);
}

const port = Number(process.env.PORT) || 5000;

await connectDB(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/jobradar");

app.listen(port, () => {
  console.log(`[api] http://localhost:${port}/api/health`);
});
