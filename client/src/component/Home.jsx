import Form from "./Form";
import { useState } from "react";
import Loader from "./Loder";

export default function Home() {
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="bg-gray-400 py-5 items-center justify-evenly mx-auto min-h-[calc(100vh-120px)]">
      <div className="lg:flex flex-1 gap-20 my-20 md:ms-28 ms-auto px-4">
        <Form
          setImageUrl={setImageUrl}
          setLoading={setLoading}
          loading={loading}
          setError={setError}
          error={error}
        />
        <div className="md:w-[450px] w-full h-[450px] flex items-center justify-center mx-auto lg:mt-0 mt-20 bg-white shadow-xl shadow-gray-600 overflow-hidden">
          {loading ? (
            <Loader />
          ) : imageUrl ? (
            <img
              src={`http://localhost:5000${imageUrl}`}
              alt="generated image"
              className="object-cover md:w-[450px] w-full h-[450px]"
            />
          ) : (
            <p className="text-gray-500 text-center px-6 font-medium">
              {error ? error : "Enter a prompt and click Generate Image to see the result here."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
