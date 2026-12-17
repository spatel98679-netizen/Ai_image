import { useState } from "react";
import axios from "axios";
import { Mic, MicOff } from "lucide-react";

export default function Form({ setImageUrl, setLoading, loading = false, setError, error = "" }) {
  const [data, setData] = useState({
    author: "",
    prompt: "",
  });
  const [listening, setListening] = useState(false);

  const SpeechRecognition =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  const handleChange = (e) => {
    setData((prevData) => ({ ...prevData, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!data.prompt.trim() || loading) return;
    if (setError) setError("");
    setLoading(true);
    generateImage();
  };

  const generateImage = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/generate-image",
        {
          author: data.author.trim(),
          prompt: data.prompt.trim(),
        }
      );
      if (res.data?.image?.imageUrl) {
        setImageUrl(res.data.image.imageUrl);
      } else if (setError) {
        setError("No image returned from server.");
      }
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to generate image. Make sure backend server is running.";
      if (setError) setError(message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    if (!SpeechRecognition) {
      if (setError) setError("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setData((prevData) => ({ ...prevData, prompt: transcript }));
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    setListening(true);
    recognition.start();
  };

  const canSubmit = data.prompt.trim() !== "" && !loading;

  return (
    <div>
      <div className="bg-white p-10 shadow-xl shadow-gray-600 md:w-[500px] w-full">
        <h1 className="font-semibold text-2xl py-1">
          Generate Image with Prompt
        </h1>
        <h3 className="text-lg py-1">
          Write your prompt according to the image you want to generate!
        </h3>
        <form className="flex flex-col" onSubmit={handleSubmit}>
          <label htmlFor="author" className="font-semibold py-2">
            Author:
          </label>
          <input
            id="author"
            type="text"
            placeholder="Author name..."
            name="author"
            value={data.author}
            className="py-3 px-5 border-2 outline-none"
            onChange={handleChange}
          />

          <label htmlFor="prompt" className="font-semibold py-2">
            Prompt
          </label>
          <textarea
            id="prompt"
            placeholder="Enter your prompt here..."
            name="prompt"
            value={data.prompt}
            className="py-3 px-5 border-2 outline-none"
            onChange={handleChange}
          />
          <div className="flex space-x-3 mt-2">
            <button
              type="button"
              onClick={startListening}
              className="py-2 px-4 bg-green-500 text-white rounded-md flex items-center space-x-2"
              disabled={listening}
            >
              {listening ? <MicOff size={20} /> : <Mic size={20} />}
              <span>{listening ? "Listening..." : "Start Voice"}</span>
            </button>
          </div>
          {error && (
            <p className="text-red-600 text-sm font-medium mt-2">{error}</p>
          )}
          <p className="font-medium text-sm my-2">
            * You can post the AI Generated Image to showcase in the community!
          </p>
          <button
            type="submit"
            className={`py-3 px-7 border-2 rounded-xl font-semibold ${
              canSubmit
                ? "bg-blue-600 text-white cursor-pointer"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
            }`}
            disabled={!canSubmit}
          >
            {loading ? "Generating..." : "Generate Image"}
          </button>
        </form>
      </div>
    </div>
  );
}
