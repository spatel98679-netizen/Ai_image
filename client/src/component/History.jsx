import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { LuLoaderPinwheel } from "react-icons/lu";
import { MdFileDownload, MdDelete } from "react-icons/md";
import axios from "axios";
import Loader from "./Loder";

export default function History() {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const style = {
    fontFamily: "Times New Roman",
  };

  const handleChange = (event) => {
    setSearch(event.target.value);
  };

  const filteredImages = Array.isArray(history)
    ? history.filter((item) => {
        const query = search.trim().toLowerCase();
        if (!query) return true;
        return (
          (item.prompt && item.prompt.toLowerCase().includes(query)) ||
          (item.author && item.author.toLowerCase().includes(query))
        );
      })
    : [];

  const downloadImage = async (img, id) => {
    setDownloadingId(id);
    try {
      const response = await fetch(`http://localhost:5000${img}`, { mode: "cors" });
      if (!response.ok) throw new Error("Failed to download image");
      const blob = await response.blob();

      const fileName = img.split("/").pop() || "image.jpg";
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error("Error downloading image:", err);
    } finally {
      setDownloadingId(null);
    }
  };

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await axios.get("http://localhost:5000/api/all-image");
        setHistory(Array.isArray(response.data?.response) ? response.data.response : []);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Failed to load images. Make sure the backend server is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/delete/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error("Error deleting:", err.message);
    }
  };

  return (
    <>
      <div className="flex flex-col items-center justify-center my-10 px-4">
        <h1 className="font-medium text-3xl text-gray-950 py-2 text-center" style={style}>
          Explore popular posts in the Community!
        </h1>
        <h2
          className="font-extrabold text-3xl text-green-700 py-3 text-center"
          style={style}
        >
          Generated with AI By HLP
        </h2>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center justify-start border-2 rounded-lg md:w-1/2 w-full px-3 my-5"
        >
          <button type="submit" className="cursor-pointer mr-2" aria-label="Search">
            <FaSearch className="text-2xl font-bold" />
          </button>
          <input
            type="text"
            value={search}
            placeholder="search prompt or author..."
            className="p-3 border-0 outline-none text-lg w-full"
            style={style}
            onChange={handleChange}
          />
        </form>
      </div>

      <div className="flex items-center justify-center mx-auto my-10 px-6">
        {loading ? (
          <Loader />
        ) : error ? (
          <p className="text-red-600 font-semibold text-lg">{error}</p>
        ) : filteredImages.length === 0 ? (
          <p className="text-gray-600 font-medium text-lg">
            No images found. Click &quot;Generate Image&quot; to create one!
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-6">
            {filteredImages.map((item) => {
              const isDownloading = downloadingId === item._id;
              return (
                <div
                  key={item._id}
                  className="w-72 bg-white shadow-xl shadow-gray-300 border-2 border-gray-950 rounded-lg overflow-hidden"
                >
                  <div className="w-72 h-72 bg-white shadow-xl shadow-gray-600">
                    <img
                      src={`http://localhost:5000${item.imageUrl}`}
                      alt={item.prompt || "Generated image"}
                      className="w-full h-72 object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between px-2 pt-2">
                    <span className="text-lg font-semibold p-1 truncate">
                      Author : {item.author}
                    </span>
                    <div className="flex items-center gap-1">
                      {isDownloading ? (
                        <LuLoaderPinwheel className="w-10 h-10 m-2 p-2 rounded-full bg-white shadow-2xl shadow-amber-200 animate-spin" />
                      ) : (
                        <button
                          type="button"
                          title="Download image"
                          className="w-10 h-10 cursor-pointer m-2 flex items-center justify-center bg-blue-100 hover:bg-blue-200 rounded-full shadow-md"
                          onClick={() => downloadImage(item.imageUrl, item._id)}
                        >
                          <MdFileDownload className="text-xl font-bold text-gray-950" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Delete image"
                        className="w-10 h-10 cursor-pointer flex items-center justify-center text-red-600 hover:bg-red-50 rounded-full"
                        onClick={() => handleDelete(item._id)}
                      >
                        <MdDelete className="text-xl" />
                      </button>
                    </div>
                  </div>
                  <div className="px-3 pb-3 break-words">
                    <span>Prompt : {item.prompt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}