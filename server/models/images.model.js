import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    fileName: {
      type: String, // e.g. img-1699-abc123.jpg
    },
    prompt: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      default: "Anonymous",
    },
  },
  { timestamps: true }
);

export const Image = mongoose.model("Image", imageSchema);