import mongoose from "mongoose";

export async function connectDB(uri) {
  mongoose.set("bufferCommands", false);
  mongoose.connection.on("error", (err) => console.error("[db] error:", err.message));

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log("[db] connected");
  } catch (err) {
    console.error(`[db] not connected (${err.message})`);
    console.error("[db] start MongoDB or set MONGO_URI. Auth and jobs need it.");
  }
}
