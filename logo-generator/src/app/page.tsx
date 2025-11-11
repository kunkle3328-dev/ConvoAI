'use client';

import { useState } from 'react';
import Modal from '@/app/components/Modal';

export default function Home() {
  const [description, setDescription] = useState('');
  const [colors, setColors] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [animatedImageUrl, setAnimatedImageUrl] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleGenerate = async (isVariation = false) => {
    setLoading(true);
    setError('');
    if (!isVariation) {
      setImageUrls([]);
    }

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description, colors, isVariation }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate logo.');
      }

      const data = await response.json();
      if (isVariation) {
        setImageUrls((prev) => [...prev, ...data.imageUrls]);
      } else {
        setImageUrls(data.imageUrls);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnimate = async () => {
    if (!selectedImage) return;

    setIsAnimating(true);
    setAnimatedImageUrl(null);
    try {
      const response = await fetch('/api/animate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageUrl: selectedImage }),
      });

      if (!response.ok) {
        throw new Error('Failed to animate logo.');
      }

      const blob = await response.blob();
      const animatedUrl = URL.createObjectURL(blob);
      setAnimatedImageUrl(animatedUrl);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnimating(false);
    }
  };

  const openModal = (url: string) => {
    setSelectedImage(url);
    setAnimatedImageUrl(null);
  }

  return (
    <>
      <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 bg-gray-50">
        <div className="w-full max-w-4xl">
          <h1 className="text-3xl sm:text-4xl font-bold text-center mb-6 sm:mb-8 text-gray-800">
            HD Professional Logo Generator
          </h1>
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter a detailed description for your logo..."
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              rows={4}
              disabled={loading}
            />
            <input
              type="text"
              value={colors}
              onChange={(e) => setColors(e.target.value)}
              placeholder="Enter color preferences (e.g., 'blue and gold')"
              className="w-full mt-4 p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              disabled={loading}
            />
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <button
                onClick={() => handleGenerate(false)}
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                disabled={loading}
              >
                {loading && !imageUrls.length ? 'Generating...' : 'Generate Logo'}
              </button>
              {imageUrls.length > 0 && (
                <button
                  onClick={() => handleGenerate(true)}
                  className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400"
                  disabled={loading}
                >
                  {loading && imageUrls.length > 0 ? 'Generating...' : 'Generate Variations'}
                </button>
              )}
            </div>
          </div>
          <div className="mt-8">
            {loading && !imageUrls.length ? (
              <div className="text-center">
                <p className="text-gray-500">Generating your logo...</p>
              </div>
            ) : error ? (
              <p className="text-red-500 text-center">{error}</p>
            ) : imageUrls.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {imageUrls.map((url, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg shadow-md cursor-pointer" onClick={() => openModal(url)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Generated Logo ${index + 1}`} className="max-w-full h-auto rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-8 p-6 bg-white rounded-lg shadow-md flex items-center justify-center min-h-[200px] sm:min-h-[300px]">
                <p className="text-gray-500 text-center">Your generated logos will appear here</p>
              </div>
            )}
          </div>
        </div>
      </main>
      {selectedImage && (
        <Modal
          imageUrl={animatedImageUrl || selectedImage}
          onClose={() => setSelectedImage(null)}
          onAnimate={handleAnimate}
          isAnimating={isAnimating}
        />
      )}
    </>
  );
}
