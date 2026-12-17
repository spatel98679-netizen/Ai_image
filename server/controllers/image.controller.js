import mongoose from "mongoose";
import { generateImage } from "../utils/generateimage.js";
import { localStore, localDelete } from "../utils/localStore.js";
import { Image } from "../models/images.model.js";
import { isDbConnected } from "../config/connectdb.js";
import { localDb } from "../utils/localDb.js";

/* -------------------- CREATE -------------------- */
export const createImage = async (req, res) => {
  const { prompt, author } = req.body;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ message: "Prompt is required" });
  }

  try {
    // 1. Fetch image URL from Unsplash
    const sourceUrl = await generateImage(prompt.trim());
    console.log("generateImage returned:", sourceUrl);

    if (sourceUrl instanceof Error) {
      return res.status(502).json({
        message: "Failed to fetch image from Unsplash",
        error: sourceUrl.message,
      });
    }

    // 2. Save locally
    const stored = await localStore(sourceUrl);
    if (stored instanceof Error) {
      return res.status(500).json({
        message: "Failed to store image locally",
        error: stored.message,
      });
    }

    // 3. Save to MongoDB (or local JSON fallback when MongoDB is unavailable)
    const cleanAuthor = author?.trim() || "Anonymous";
    const image = isDbConnected()
      ? await new Image({
          imageUrl: stored.imagePath,       // e.g. /uploads/img-123.jpg
          fileName: stored.fileName,        // keep for deletion later
          prompt: prompt.trim(),
          author: cleanAuthor,
        }).save()
      : await localDb.create({
          imageUrl: stored.imagePath,
          fileName: stored.fileName,
          prompt: prompt.trim(),
          author: cleanAuthor,
        });

    return res.status(201).json({
      message: "Image stored successfully",
      image,
    });
  } catch (error) {
    console.log("createImage error:", error);
    return res.status(500).json({
      message: "Something went wrong while creating the image",
      error: error.message,
    });
  }
};

/* -------------------- READ -------------------- */
export const getAllImages = async (req, res) => {
  try {
    const images = isDbConnected()
      ? await Image.find().sort({ createdAt: -1 })
      : await localDb.findAll();
    return res.status(200).json({
      message: "Images found successfully",
      count: images.length,
      response: images,
    });
  } catch (error) {
    console.log("getAllImages error:", error);
    return res.status(500).json({
      message: "Failed to fetch images",
      error: error.message,
    });
  }
};

/* -------------------- DELETE -------------------- */
export const deleteImage = async (req, res) => {
  const { id } = req.params;

  try {
    if (isDbConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid image ID" });
      }

      const image = await Image.findById(id);
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }

      const deleted = await localDelete(image.fileName || image.imageUrl);
      if (deleted instanceof Error) {
        console.log("File delete failed, continuing with DB delete:", deleted.message);
      }

      await Image.findByIdAndDelete(id);
    } else {
      const image = await localDb.findById(id);
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }

      const deleted = await localDelete(image.fileName || image.imageUrl);
      if (deleted instanceof Error) {
        console.log("File delete failed, continuing with local delete:", deleted.message);
      }

      await localDb.deleteById(id);
    }

    return res.status(200).json({
      message: "Image deleted successfully",
      id,
    });
  } catch (error) {
    console.log("deleteImage error:", error);
    return res.status(500).json({
      message: "Failed to delete image",
      error: error.message,
    });
  }
};