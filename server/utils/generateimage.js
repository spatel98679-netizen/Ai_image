import axios from "axios";
import "dotenv/config";

export const generateImage = async (prompt) => {
  const keys = [process.env.UNSPLASH_ACCESS_KEY, process.env.access].filter(
    (key, idx, arr) => key && arr.indexOf(key) === idx
  );
  if (keys.length === 0) {
    return new Error("Missing Unsplash API key (UNSPLASH_ACCESS_KEY)");
  }

  let lastError;
  for (const accessKey of keys) {
    try {
      const res = await axios.get(`https://api.unsplash.com/search/photos`, {
        params: {
          query: prompt,
          client_id: accessKey,
          per_page: 1,
          page: 1,
        },
      });

      const first = res.data?.results?.[0];
      if (!first) {
        return new Error("No image results found for this prompt");
      }

      console.log("Unsplash image URL:", first.urls.regular);
      return first.urls.regular; // remote URL string
    } catch (error) {
      lastError = error;
      console.log("Unsplash error:", error.response?.data || error.message);
      if (error.response?.status !== 401) {
        break;
      }
    }
  }

  return new Error(lastError?.message || "Unsplash request failed");
};

// 🎨 Generate image using ImagePig API
// export const generateImage = async (prompt, category = "general", resolution = "512x512", color = "full-color") => {
//   try {
//     // Define ImagePig API URL and Payload
//     const apiUrl = "https://api.imagepig.com/xl";
//     const payload = {
//       prompt,
//       category,
//       resolution,
//       color,
//     };

//     // Make API request to ImagePig
//     const response = await axios.post(apiUrl, payload, {
//       headers: {
//         "Api-Key": process.env.IMAGEPIG_API_KEY, // Your ImagePig API key
//         "Content-Type": "application/json",
//       },
//     });

//     // ✅ Validate the response and return base64 data
//     if (response.status === 200 && response.data?.image_data) {
//       return `data:image/png;base64,${response.data.image_data}`;
//     } else {
//       console.error("⚠ ImagePig API did not return valid image data");
//       return null;
//     }
//   } catch (error) {
//     console.error("❌ Error generating image with ImagePig API:", error.message);
//     return null;
//   }
// };
