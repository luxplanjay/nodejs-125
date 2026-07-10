import mongoose from "mongoose";
import { Student } from "../models/student.js";

export const connectMongoDB = async () => {
  try {
    const url = process.env.MONGO_URL;
    await mongoose.connect(url);
    console.log("✅ Connected to DB");
    await Student.syncIndexes();
  } catch (error) {
    console.log("❌ Ooops, error connecting to db", error);
    process.exit(1);
  }
};
