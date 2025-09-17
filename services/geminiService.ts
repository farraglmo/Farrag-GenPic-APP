
import { GoogleGenAI, Modality, Part } from "@google/genai";
import { ImageFile, GeneratedContent } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const imageEditModel = 'gemini-2.5-flash-image-preview'; // Nano Banana
const textModel = 'gemini-2.5-flash';

export const resizeImageToAspectRatio = (
  imageFile: ImageFile,
  targetRatio: string // e.g., '1:1'
): Promise<ImageFile> => {
  return new Promise((resolve, reject) => {
    const [targetWidthRatio, targetHeightRatio] = targetRatio.split(':').map(Number);
    if (isNaN(targetWidthRatio) || isNaN(targetHeightRatio) || targetHeightRatio === 0) {
      return reject(new Error('Invalid aspect ratio format.'));
    }
    const targetAspectRatio = targetWidthRatio / targetHeightRatio;

    const image = new Image();
    image.src = imageFile.preview;

    image.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return reject(new Error('Could not get canvas context.'));
      }

      const sourceWidth = image.width;
      const sourceHeight = image.height;
      const sourceAspectRatio = sourceWidth / sourceHeight;

      let canvasWidth = sourceWidth;
      let canvasHeight = sourceHeight;

      // Determine the new canvas dimensions to contain the original image within the new aspect ratio.
      if (sourceAspectRatio > targetAspectRatio) {
        // Source is wider than target, so height will be determined by target ratio.
        canvasHeight = sourceWidth / targetAspectRatio;
      } else {
        // Source is taller than or equal to target, so width will be determined by target ratio.
        canvasWidth = sourceHeight * targetAspectRatio;
      }

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      
      // Calculate position to center the image.
      const x = (canvasWidth - sourceWidth) / 2;
      const y = (canvasHeight - sourceHeight) / 2;

      // Draw the original image centered on the new canvas.
      ctx.drawImage(image, x, y, sourceWidth, sourceHeight);

      // Convert canvas to blob and then to file.
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            return reject(new Error('Canvas to Blob conversion failed.'));
          }
          // Preserve original file name, but change extension to png.
          const fileNameParts = imageFile.file.name.split('.');
          fileNameParts.pop();
          const newFileName = `${fileNameParts.join('.') || 'image'}.png`;

          const newFile = new File([blob], newFileName, { type: 'image/png' });
          const newPreview = canvas.toDataURL('image/png');

          resolve({ file: newFile, preview: newPreview });
        },
        'image/png',
        1
      );
    };

    image.onerror = (err) => {
      reject(new Error(`Failed to load image for resizing: ${err}`));
    };
  });
};

const fileToGenerativePart = async (file: File): Promise<Part> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve(''); // Should not happen with readAsDataURL
      }
    };
    reader.readAsDataURL(file);
  });
  const base64EncodedData = await base64EncodedDataPromise;
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
};

export const describeImageStyle = async (styleImage: ImageFile): Promise<string> => {
    try {
        const imagePart = await fileToGenerativePart(styleImage.file);
        const textPart = { text: "Describe the visual style of this image in detail. Focus on the mood, lighting, color palette, composition, and overall aesthetic. This description will be used as a prompt for an AI image generator." };

        const response = await ai.models.generateContent({
            model: textModel,
            contents: { parts: [imagePart, textPart] },
        });
        
        const description = response.text;
        if (!description) {
            throw new Error("API did not return a style description.");
        }
        return description;

    } catch (error) {
        console.error("Error describing image style:", error);
        throw new Error("Failed to describe image style. Please check the console for more details.");
    }
};


export const generateImageFromPrompt = async (
  productImage: ImageFile,
  prompt: string
): Promise<GeneratedContent> => {
  try {
    const parts: Part[] = [
      await fileToGenerativePart(productImage.file),
      { text: prompt }
    ];

    const result = await ai.models.generateContent({
      model: imageEditModel,
      contents: { parts: parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const generatedContent: GeneratedContent = { image: null, text: null };

    if (result.candidates && result.candidates.length > 0) {
      for (const part of result.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          generatedContent.image = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
        if (part.text) {
          generatedContent.text = part.text;
        }
      }
    }

    if (!generatedContent.image) {
      throw new Error("API did not return an image. Please try adjusting your prompt or images.");
    }
    
    return generatedContent;

  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image. Please check the console for more details.");
  }
};
