import React, { useRef, useState } from 'react';
import { Camera, Upload, Image as ImageIcon } from 'lucide-react';

interface CameraCaptureProps {
  onImageCapture: (base64: string) => void;
  isLoading: boolean;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageCapture, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      onImageCapture(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !isLoading) {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div 
        role="button"
        tabIndex={0}
        aria-label="Upload or take a photo of waste item"
        aria-disabled={isLoading}
        onKeyDown={handleKeyDown}
        className={`relative group border-2 border-dashed rounded-3xl p-8 text-center transition-all duration-300 ease-in-out 
        ${dragActive ? 'border-green-500 bg-green-50 scale-[1.02]' : 'border-gray-300 hover:border-green-400 hover:bg-gray-50 bg-white'}
        ${isLoading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}
        focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-500`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
          disabled={isLoading}
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className="flex flex-col items-center gap-4" aria-hidden={isLoading}>
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2 shadow-inner group-hover:scale-110 transition-transform duration-300">
            <Camera className="w-10 h-10" aria-hidden="true" />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-gray-800">
              Scan Waste Item
            </h3>
            <p className="text-gray-500 text-sm">
              Tap to take a photo or upload
            </p>
          </div>

          <div className="flex items-center gap-2 mt-4 text-xs font-medium text-gray-400 uppercase tracking-wider">
            <span className="h-px w-8 bg-gray-200" aria-hidden="true"></span>
            Or Drop File
            <span className="h-px w-8 bg-gray-200" aria-hidden="true"></span>
          </div>
        </div>

        {isLoading && (
          <div 
            className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center rounded-3xl"
            role="status"
            aria-live="polite"
          >
             <div className="relative">
                <div className="w-16 h-16 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <ImageIcon className="w-6 h-6 text-green-600 opacity-50" aria-hidden="true" />
                </div>
             </div>
             <p className="mt-4 text-green-700 font-semibold animate-pulse">Analyzing...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraCapture;