import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, "..", "public", "uploads");

/**
 * Download a remote image URL and save it locally.
 * Returns: { fileName, mimeType, imagePath, filePath }
 * On failure: returns an Error instance.
 */
export const localStore = async (sourceUrl) => {
  try {
    if (!sourceUrl || typeof sourceUrl !== "string") {
      return new Error("Invalid image URL passed to localStore");
    }

    // 1. Download the image as a stream/buffer
    const res = await axios.get(sourceUrl, {
      responseType: "arraybuffer",
      timeout: 20000,
    });

    const mimeType = res.headers["content-type"] || "image/jpeg";
    const ext = mimeType.includes("png")
      ? "png"
      : mimeType.includes("webp")
      ? "webp"
      : "jpg";

    // 2. Build a unique filename
    const fileName = `img-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    // 3. Ensure upload dir exists
    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    // 4. Write the file
    const filePath = path.join(UPLOAD_DIR, fileName);
    await fs.writeFile(filePath, Buffer.from(res.data));

    console.log(`Saved locally: ${filePath}`);

    return {
      fileName,
      mimeType,
      filePath,
      imagePath: `/uploads/${fileName}`, // served by express.static
    };
  } catch (error) {
    console.log("localStore error:", error.message);
    return new Error(error.message || "Failed to store image locally");
  }
};

/**
 * Delete a local image by filename or by its public path (/uploads/xxx.jpg).
 * Returns true on success, Error on failure.
 */
export const localDelete = async (fileNameOrPath) => {
  try {
    if (!fileNameOrPath) return new Error("No file specified");

    const fileName = fileNameOrPath.startsWith("/uploads/")
      ? fileNameOrPath.replace("/uploads/", "")
      : path.basename(fileNameOrPath);

    const filePath = path.join(UPLOAD_DIR, fileName);

    await fs.unlink(filePath);
    console.log(`Deleted locally: ${filePath}`);
    return true;
  } catch (error) {
    // File already gone → not fatal
    if (error.code === "ENOENT") {
      console.log("File already missing:", fileNameOrPath);
      return true;
    }
    console.log("localDelete error:", error.message);
    return new Error(error.message || "Failed to delete image");
  }
};