import React, { useCallback } from 'react';
import { UploadCloud } from 'lucide-react';

interface DropzoneProps {
  onFilesDropped: (files: File[]) => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFilesDropped }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const files = Array.from(e.dataTransfer.files).filter((f: File) => 
        f.name.toLowerCase().endsWith('.srt') || f.type === "application/x-subrip"
      );
      if (files.length > 0) {
        onFilesDropped(files);
      }
    },
    [onFilesDropped]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      onFilesDropped(files);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="w-full h-64 border-2 border-dashed border-slate-600 rounded-2xl flex flex-col items-center justify-center bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer group"
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input
        type="file"
        id="fileInput"
        multiple
        accept=".srt"
        className="hidden"
        onChange={handleFileSelect}
      />
      <div className="p-4 rounded-full bg-slate-700/50 group-hover:scale-110 transition-transform mb-4">
        <UploadCloud className="w-10 h-10 text-cyan-400" />
      </div>
      <p className="text-lg font-medium text-slate-200">
        Click to upload or drag & drop SRT files
      </p>
      <p className="text-sm text-slate-400 mt-2">
        Supports multiple files
      </p>
    </div>
  );
};