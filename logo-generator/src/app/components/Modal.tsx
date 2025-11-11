'use client';

import { FC } from 'react';

interface ModalProps {
  imageUrl: string;
  onClose: () => void;
  onAnimate: () => void;
  isAnimating: boolean;
}

const Modal: FC<ModalProps> = ({ imageUrl, onClose, onAnimate, isAnimating }) => {
  const handleDownload = (format: 'png' | 'jpg') => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(`image/${format}`);
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `logo.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
      <div className="relative max-w-lg w-full">
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 m-4 text-white text-4xl font-bold"
        >
          &times;
        </button>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-2xl animate-fade-in">
          {isAnimating ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <p className="text-gray-500">Animating your logo...</p>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="Enlarged Logo" className="w-full h-auto rounded" />
          )}
          <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 mt-4">
            <button
              onClick={() => handleDownload('png')}
              className="bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Download PNG
            </button>
            <button
              onClick={() => handleDownload('jpg')}
              className="bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
            >
              Download JPG
            </button>
            <button
              onClick={onAnimate}
              className="bg-purple-600 text-white font-bold py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
              disabled={isAnimating}
            >
              {isAnimating ? 'Animating...' : 'Animate Logo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
