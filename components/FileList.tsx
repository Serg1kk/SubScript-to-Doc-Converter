import React from 'react';
import { UploadedFile, FileStatus } from '../types';
import { FileIcon, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import clsx from 'clsx';

interface FileListProps {
  files: UploadedFile[];
  onRemove: (id: string) => void;
}

export const FileList: React.FC<FileListProps> = ({ files, onRemove }) => {
  if (files.length === 0) return null;

  return (
    <div className="space-y-3">
      {files.map((file) => (
        <div 
          key={file.id} 
          className="flex items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm"
        >
          <div className="flex items-center gap-4 overflow-hidden">
            <div className={clsx("p-2 rounded-lg", 
              file.status === FileStatus.COMPLETED ? "bg-green-500/10 text-green-400" :
              file.status === FileStatus.ERROR ? "bg-red-500/10 text-red-400" :
              "bg-slate-700 text-slate-400"
            )}>
              <FileIcon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-slate-200 truncate">{file.originalName}</p>
              <p className="text-xs text-slate-500">
                {(file.file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {file.status === FileStatus.PROCESSING && (
              <div className="flex items-center gap-2 text-blue-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm hidden sm:inline">Converting...</span>
              </div>
            )}
            
            {file.status === FileStatus.COMPLETED && (
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm hidden sm:inline">Done</span>
              </div>
            )}

            {file.status === FileStatus.ERROR && (
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm hidden sm:inline">Failed</span>
              </div>
            )}

            {file.status === FileStatus.PENDING && (
               <button 
               onClick={() => onRemove(file.id)}
               className="p-1 hover:bg-slate-700 rounded-full text-slate-500 hover:text-slate-300 transition-colors"
             >
               <X className="w-5 h-5" />
             </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};