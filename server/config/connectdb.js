import "dotenv/config";
import mongoose from "mongoose";

let dbConnected = false;

export const isDbConnected = () => dbConnected && mongoose.connection.readyState === 1;

export const connectDB = async () => {
    const mongoUri = process.env.MongoDB;
    if (!mongoUri) {
        console.warn("Missing MongoDB URI in .env. Using local JSON fallback storage.");
        dbConnected = false;
        return false;
    }

    try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
        dbConnected = true;
        console.log("MongoDB connected");
        return true;
    } catch (error) {
        dbConnected = false;
        const message = error instanceof Error ? error.message : "Unknown error";
        const safeMessage = message.replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[redacted MongoDB URI]");
        console.warn("MongoDB unavailable (" + safeMessage + "). Using local JSON fallback storage.");
        return false;
    }
};