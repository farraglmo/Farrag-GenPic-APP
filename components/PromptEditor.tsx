
import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface PromptEditorProps {
    prompt: string;
    setPrompt: (value: string) => void;
    isLoading?: boolean;
}

export const PromptEditor: React.FC<PromptEditorProps> = ({ prompt, setPrompt, isLoading }) => {
    return (
        <div className="flex-grow flex flex-col relative">
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-400 mb-2">4. Review & Edit Prompt</label>
            <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={8}
                className="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-300 flex-grow"
                placeholder="The AI-generated prompt will appear here..."
                disabled={isLoading}
            />
            {isLoading && (
                <div className="absolute inset-0 bg-gray-800 bg-opacity-75 flex flex-col items-center justify-center rounded-lg pointer-events-none">
                    <LoadingSpinner />
                    <p className="text-gray-300 mt-2 text-sm font-semibold">Analyzing style image...</p>
                </div>
            )}
        </div>
    );
};
