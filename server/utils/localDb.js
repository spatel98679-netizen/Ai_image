import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.resolve(__dirname, "..", "data", "images.json");

const readRecords = async () => {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
};

const writeRecords = async (records) => {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), "utf8");
};

export const localDb = {
  async findAll() {
    const records = await readRecords();
    return [...records].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async create({ imageUrl, fileName, prompt, author }) {
    const records = await readRecords();
    const now = new Date().toISOString();
    const record = {
      _id: crypto.randomUUID(),
      imageUrl,
      fileName,
      prompt,
      author: author || "Anonymous",
      createdAt: now,
      updatedAt: now,
    };
    records.push(record);
    await writeRecords(records);
    return record;
  },

  async findById(id) {
    const records = await readRecords();
    return records.find((item) => item._id === id) || null;
  },

  async deleteById(id) {
    const records = await readRecords();
    const next = records.filter((item) => item._id !== id);
    await writeRecords(next);
  },
};
