
import React from 'react';
import { SparklesIcon } from './Icon';

export const Header: React.FC = () => {
    return (
        <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
            <div className="container mx-auto px-4 lg:px-8 py-4 flex items-center">
                <SparklesIcon className="w-8 h-8 text-indigo-400 mr-3" />
                <h1 className="text-2xl font-bold text-white tracking-tight">AI Product Photo Studio</h1>
                <span className="ml-3 bg-indigo-500 text-indigo-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">Nano Banana</span>
            </div>
        </header>
    );
}
