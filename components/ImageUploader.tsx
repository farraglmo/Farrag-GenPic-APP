
import React, { useState, useCallback } from 'react';
import { ImageFile } from '../types';
import { UploadIcon } from './Icon';

interface ImageUploaderProps {
  id: string;
  title: string;
  onImageUpload: (file: ImageFile | null) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, onImageUpload }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const preview = reader.result as string;
        setImagePreview(preview);
        onImageUpload({ file, preview });
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
      onImageUpload(null);
    }
  }, [onImageUpload]);

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg h-full flex flex-col">
      <h2 className="text-xl font-bold mb-4 text-white">{title}</h2>
      <div className="flex-grow flex items-center justify-center border-2 border-dashed border-gray-600 rounded-lg p-4 bg-gray-900/50 transition-colors duration-300">
        <label htmlFor={id} className="cursor-pointer text-center w-full h-full flex flex-col items-center justify-center">
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="max-h-64 w-auto object-contain rounded-md" />
          ) : (
            <div className="text-gray-400 flex flex-col items-center">
              <UploadIcon className="w-12 h-12 mb-2"/>
              <span className="font-semibold">Click to upload</span>
              <p className="text-xs">PNG, JPG, WEBP</p>
            </div>
          )}
          <input id={id} type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
        </label>
      </div>
    </div>
  );
};
