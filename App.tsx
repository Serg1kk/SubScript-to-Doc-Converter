import React, { useState } from 'react';
import { Dropzone } from './components/Dropzone';
import { FileList } from './components/FileList';
import { Settings } from './components/Settings';
import { UploadedFile, FileStatus, OutputFormat, ProcessingOptions } from './types';
import { parseSrt, extractRawText } from './services/srtParser';
import { formatTextWithGemini } from './services/geminiService';
import { generateAndSaveFile } from './services/exporter';
import { ArrowRight, Trash2 } from 'lucide-react';

const App: React.FC = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [options, setOptions] = useState<ProcessingOptions>({
    format: OutputFormat.DOCX,
    useAI: false,
    removeTimestamps: true,
  });

  const handleFilesDropped = (newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      originalName: file.name,
      status: FileStatus.PENDING,
    }));
    setFiles(prev => [...prev, ...uploadedFiles]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const clearAll = () => {
    setFiles([]);
  };

  const processFiles = async () => {
    setIsProcessing(true);

    const pendingFiles = files.filter(f => f.status === FileStatus.PENDING || f.status === FileStatus.ERROR);
    
    // Process strictly one by one to avoid rate limits if using AI
    for (const fileItem of pendingFiles) {
      // Update status to processing
      setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: FileStatus.PROCESSING } : f));

      try {
        // 1. Parse SRT
        const entries = await parseSrt(fileItem.file);
        
        // 2. Extract Raw Text
        let content = extractRawText(entries);

        // 3. Optional AI Formatting
        if (options.useAI) {
          content = await formatTextWithGemini(content);
        } else {
            // If simple conversion, add double newlines for paragraph separation to make it readable
            content = entries.map(e => e.text).join('\n\n');
        }

        // 4. Generate & Save
        await generateAndSaveFile(fileItem.originalName, content, options.format);

        // Update status to completed
        setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: FileStatus.COMPLETED } : f));

      } catch (error) {
        console.error("Error processing file:", fileItem.originalName, error);
        setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: FileStatus.ERROR, error: 'Conversion failed' } : f));
      }
    }

    setIsProcessing(false);
  };

  const pendingCount = files.filter(f => f.status === FileStatus.PENDING).length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 md:p-12">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Header Section (Mobile/Tablet full width, Desktop spans 2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
              SubScript Converter
            </h1>
            <p className="text-slate-400 text-lg">
              Transform your SRT subtitles into readable documents instantly.
            </p>
          </div>

          <Dropzone onFilesDropped={handleFilesDropped} />

          {files.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">Your Files</h2>
                <button 
                  onClick={clearAll}
                  className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
                  disabled={isProcessing}
                >
                  <Trash2 className="w-4 h-4" /> Clear All
                </button>
              </div>
              <FileList files={files} onRemove={removeFile} />
            </div>
          )}
        </div>

        {/* Sidebar / Settings Section */}
        <div className="lg:col-span-1 space-y-6">
           {/* Sticky Action Card */}
           <div className="lg:sticky lg:top-8 space-y-6">
              <Settings 
                options={options} 
                setOptions={setOptions} 
                disabled={isProcessing} 
              />

              <button
                onClick={processFiles}
                disabled={isProcessing || pendingCount === 0}
                className={
                  `w-full py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-lg
                  ${isProcessing || pendingCount === 0 
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-900/20'
                  }`
                }
              >
                <span>{isProcessing ? 'Processing...' : `Convert ${pendingCount > 0 ? pendingCount : ''} Files`}</span>
                {!isProcessing && <ArrowRight className="w-5 h-5" />}
              </button>

              <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-700/50">
                <h4 className="font-medium text-slate-300 mb-2 text-sm">How it works</h4>
                <ul className="text-sm text-slate-500 space-y-2 list-disc list-inside">
                  <li>Upload multiple .SRT files</li>
                  <li>Choose Word or PDF format</li>
                  <li>Enable <strong>AI Polish</strong> to fix grammar and line breaks (requires API key)</li>
                  <li>Download starts automatically</li>
                </ul>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default App;