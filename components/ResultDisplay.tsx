import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { DownloadIcon } from './Icon';

interface ResultDisplayProps {
  isLoading: boolean;
  error: string | null;
  generatedImage: string | null;
  generatedText: string | null;
}

const sanitizeFilename = (name: string): string => {
  return name
    .replace(/['"`]/g, '') // Remove quotes that the model might add
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/[^a-z0-9-]/g, '') // Remove any non-alphanumeric characters except hyphens
    .slice(0, 60) || 'generated-image'; // Truncate and provide a fallback
};

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ isLoading, error, generatedImage, generatedText }) => {
  
  const downloadWithLink = (filename: string) => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleDownload = async () => {
    if (!generatedImage) return;
    
    const filename = generatedText 
      ? `${sanitizeFilename(generatedText)}.png`
      : 'ai-generated-product-photo.png';
      
    // Use the File System Access API if available for a "Save As" dialog
    if ('showSaveFilePicker' in window) {
      try {
        const response = await fetch(generatedImage);
        const blob = await response.blob();

        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: 'PNG Image',
            accept: { 'image/png': ['.png'] },
          }],
        });
        
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
      } catch (err) {
        // User cancellation is not an error.
        if (err instanceof DOMException && err.name === 'AbortError') {
          console.log('User cancelled the save dialog.');
        } else if (err instanceof DOMException && err.name === 'SecurityError') {
          // This error is expected in sandboxed environments like cross-origin iframes.
          console.warn('Could not show "Save As" dialog due to security restrictions. Falling back to direct download.');
          downloadWithLink(filename);
        } else {
          console.error('Could not save file:', err);
          // Fallback to the simple download method if the API fails for other reasons.
          downloadWithLink(filename);
        }
      }
    } else {
      // Fallback for older browsers
      downloadWithLink(filename);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg h-full flex flex-col">
      <h2 className="text-xl font-bold mb-4 text-white">4. Generated Result</h2>
      <div className="flex-grow flex items-center justify-center border-2 border-dashed border-gray-600 rounded-lg p-4 bg-gray-900/50 min-h-[300px] lg:min-h-0">
        {isLoading && (
          <div className="text-center text-gray-400">
            <LoadingSpinner className="w-16 h-16 mx-auto mb-4" />
            <p className="font-semibold text-lg">Generating your image...</p>
            <p className="text-sm">This may take a moment.</p>
          </div>
        )}
        {error && (
          <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg">
            <h3 className="font-bold text-lg">An Error Occurred</h3>
            <p className="text-sm">{error}</p>
          </div>
        )}
        {!isLoading && !error && generatedImage && (
          <div className="w-full">
            <a href={generatedImage} target="_blank" rel="noopener noreferrer" title="Click to open full size in a new tab" className="block cursor-pointer">
              <img src={generatedImage} alt="Generated result" className="w-full h-auto object-contain rounded-md shadow-lg" />
            </a>
            <div className="mt-4">
              <button
                onClick={handleDownload}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <DownloadIcon className="w-5 h-5" />
                <span>Download Image</span>
              </button>
            </div>
          </div>
        )}
        {!isLoading && !error && !generatedImage && (
          <div className="text-center text-gray-500">
            <p>Your generated image will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};