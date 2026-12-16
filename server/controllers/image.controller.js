

import { generateImage } from "../utils/generateimage.js";
import { localStore, localDelete } from "../utils/localStore.js";
import { Image } from "../models/images.model.js";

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
      return res.status(500).json({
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

    // 3. Save to MongoDB
    const image = await new Image({
      imageUrl: stored.imagePath,       // e.g. /uploads/img-123.jpg
      fileName: stored.fileName,        // keep for deletion later
      prompt: prompt.trim(),
      author: author || "Anonymous",
    }).save();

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
    const images = await Image.find().sort({ createdAt: -1 });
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
    const image = await Image.findById(id);
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    // Delete file from disk first
    const deleted = await localDelete(image.fileName || image.imageUrl);
    if (deleted instanceof Error) {
      console.log("File delete failed, continuing with DB delete:", deleted.message);
    }

    // Delete from MongoDB
    await Image.findByIdAndDelete(id);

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