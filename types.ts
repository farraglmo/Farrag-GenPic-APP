export interface ImageFile {
  file: File;
  preview: string;
}

export interface Option {
  label: string;
  value: string;
}

export interface AspectRatio extends Option {
  ratio: string;
}
export type LightingStyle = Option;
export type CameraPerspective = Option;

export interface GeneratedContent {
  image: string | null;
  text: string | null;
}

// FIX: Add types for the File System Access API to fix window.showSaveFilePicker type errors.
// This is an experimental browser API and its types might not be included in default TypeScript library files.
declare global {
  interface Window {
    showSaveFilePicker(options?: SaveFilePickerOptions): Promise<FileSystemFileHandle>;
  }

  interface SaveFilePickerOptions {
    suggestedName?: string;
    types?: {
      description?: string;
      accept?: Record<string, string[]>;
    }[];
  }

  interface FileSystemFileHandle {
    createWritable(): Promise<FileSystemWritableFileStream>;
  }

  interface FileSystemWritableFileStream extends WritableStream {
    write(data: Blob): Promise<void>;
    close(): Promise<void>;
  }
}
