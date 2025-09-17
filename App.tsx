
import React, { useState, useEffect, useCallback } from 'react';
import { ImageFile, AspectRatio, LightingStyle, CameraPerspective } from './types';
import { ASPECT_RATIOS, LIGHTING_STYLES, CAMERA_PERSPECTIVES } from './constants';
import { generateImageFromPrompt, describeImageStyle, resizeImageToAspectRatio } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { OptionSelector } from './components/OptionSelector';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Header } from './components/Header';
import { ResultDisplay } from './components/ResultDisplay';
import { PromptEditor } from './components/PromptEditor';

const App: React.FC = () => {
  const [productImage, setProductImage] = useState<ImageFile | null>(null);
  const [styleImage, setStyleImage] = useState<ImageFile | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(ASPECT_RATIOS[0]);
  const [lightingStyle, setLightingStyle] = useState<LightingStyle>(LIGHTING_STYLES[0]);
  const [cameraPerspective, setCameraPerspective] = useState<CameraPerspective>(CAMERA_PERSPECTIVES[0]);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPromptGenerating, setIsPromptGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generatePrompt = async () => {
      setIsPromptGenerating(true);
      setError(null);
      let newPrompt = `Generate a professional product photo of the subject.`;
      newPrompt += ` The aspect ratio should be ${aspectRatio.value}.`;
      newPrompt += ` Use a ${lightingStyle.value} lighting style.`;
      newPrompt += ` The camera perspective should be ${cameraPerspective.value}.`;

      if (styleImage) {
        try {
          const styleDescription = await describeImageStyle(styleImage);
          newPrompt += ` The style should match the following description: "${styleDescription.trim()}"`;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred while analyzing the style image.';
            setError(errorMessage);
            console.error(err);
            newPrompt += ` The final image should strongly reference the aesthetic, color palette, and mood of the provided style image.`;
        }
      }

      newPrompt += ` Ensure the product is the main focus, looks appealing, and is presented in a clean, high-quality setting suitable for e-commerce or marketing.`;
      setPrompt(newPrompt);
      setIsPromptGenerating(false);
    };
    generatePrompt();
  }, [aspectRatio, lightingStyle, cameraPerspective, styleImage]);

  const handleGenerateClick = useCallback(async () => {
    if (!productImage) {
      setError('Please upload a product photo first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setGeneratedText(null);

    try {
      const resizedProductImage = await resizeImageToAspectRatio(productImage, aspectRatio.ratio);
      const finalPrompt = `${prompt}\n\nIn the text response, provide a short, descriptive, kebab-case filename for the generated image.`;
      const result = await generateImageFromPrompt(resizedProductImage, finalPrompt);
      if (result.image) {
        setGeneratedImage(result.image);
      }
      if (result.text) {
        setGeneratedText(result.text);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [productImage, prompt, aspectRatio]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Image Uploads */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            <ImageUploader
              id="product-image"
              title="1. Upload Product Photo"
              onImageUpload={setProductImage}
            />
            <ImageUploader
              id="style-image"
              title="2. Upload Style Reference (Optional)"
              onImageUpload={setStyleImage}
            />
          </div>

          {/* Middle: Controls */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold mb-4 text-white">3. Customize Style</h2>
              <div className="space-y-6">
                <OptionSelector
                  label="Aspect Ratio"
                  options={ASPECT_RATIOS}
                  selectedValue={aspectRatio.value}
                  onChange={(value) => setAspectRatio(ASPECT_RATIOS.find(o => o.value === value)!)}
                />
                <OptionSelector
                  label="Lighting Style"
                  options={LIGHTING_STYLES}
                  selectedValue={lightingStyle.value}
                  onChange={(value) => setLightingStyle(LIGHTING_STYLES.find(o => o.value === value)!)}
                />
                <OptionSelector
                  label="Camera Perspective"
                  options={CAMERA_PERSPECTIVES}
                  selectedValue={cameraPerspective.value}
                  onChange={(value) => setCameraPerspective(CAMERA_PERSPECTIVES.find(o => o.value === value)!)}
                />
              </div>
            </div>
            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg flex-grow flex flex-col">
               <PromptEditor prompt={prompt} setPrompt={setPrompt} isLoading={isPromptGenerating} />
              <button
                onClick={handleGenerateClick}
                disabled={isLoading || !productImage || isPromptGenerating}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg"
              >
                {isLoading ? <LoadingSpinner /> : 'Generate Image'}
              </button>
            </div>
          </div>

          {/* Right Side: Results */}
          <div className="lg:col-span-4">
             <ResultDisplay
                isLoading={isLoading}
                error={error}
                generatedImage={generatedImage}
                generatedText={generatedText}
              />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
