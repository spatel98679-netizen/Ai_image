import express from "express";
import cors from "cors";
import { imageRouter } from "./routes/image.route.js";
import { connectDB } from "./config/connectDB.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setServers } from "node:dns/promises";

setServers(["1.1.1.1", "8.8.8.8"]);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
try {
    connectDB();
    console.log("mongo connected");
} catch (error) {
    console.log(error);
}
const app = express();
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "public", "uploads")));
app.get("/", (req, res) => {
    res.send("Hello World");
});


app.use("/api", imageRouter);

app.listen(5000, () => {
    console.log("Server running on port 5000");
});