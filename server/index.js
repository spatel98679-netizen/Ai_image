import express from "express";
import cors from "cors";
import { imageRouter } from "./routes/image.route.js";
import { connectDB } from "./config/connectdb.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));
app.get("/", (req, res) => {
    res.send("Hello World");
});


app.use("/api", imageRouter);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer().catch((error) => {
    const message = error instanceof Error ? error.message : "Unknown error";
    const safeMessage = message.replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[redacted MongoDB URI]");
    console.error("Failed to start server:", safeMessage);
    process.exitCode = 1;
});