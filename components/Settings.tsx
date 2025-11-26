import React from 'react';
import { OutputFormat, ProcessingOptions } from '../types';
import { FileText, FileType, Sparkles } from 'lucide-react';
import clsx from 'clsx';

interface SettingsProps {
  options: ProcessingOptions;
  setOptions: React.Dispatch<React.SetStateAction<ProcessingOptions>>;
  disabled: boolean;
}

export const Settings: React.FC<SettingsProps> = ({ options, setOptions, disabled }) => {
  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 space-y-6">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        Configuration
      </h3>

      <div className="space-y-4">
        {/* Output Format */}
        <div>
          <label className="text-sm font-medium text-slate-400 mb-3 block">Output Format</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setOptions(prev => ({ ...prev, format: OutputFormat.DOCX }))}
              disabled={disabled}
              className={clsx(
                "flex items-center justify-center gap-2 p-3 rounded-lg border transition-all",
                options.format === OutputFormat.DOCX
                  ? "bg-blue-600/20 border-blue-500 text-blue-400"
                  : "bg-slate-700/30 border-transparent text-slate-400 hover:bg-slate-700/50"
              )}
            >
              <FileText className="w-5 h-5" />
              <span>Word (.docx)</span>
            </button>
            <button
              onClick={() => setOptions(prev => ({ ...prev, format: OutputFormat.PDF }))}
              disabled={disabled}
              className={clsx(
                "flex items-center justify-center gap-2 p-3 rounded-lg border transition-all",
                options.format === OutputFormat.PDF
                  ? "bg-red-600/20 border-red-500 text-red-400"
                  : "bg-slate-700/30 border-transparent text-slate-400 hover:bg-slate-700/50"
              )}
            >
              <FileType className="w-5 h-5" />
              <span>PDF (.pdf)</span>
            </button>
          </div>
        </div>

        {/* AI Enhancement */}
        <div className="pt-2 border-t border-slate-700/50">
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="font-medium text-slate-200">AI Polish</p>
                <p className="text-xs text-slate-500">Fix formatting & merge lines using Gemini</p>
              </div>
            </div>
            <button
              onClick={() => setOptions(prev => ({ ...prev, useAI: !prev.useAI }))}
              disabled={disabled}
              className={clsx(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                options.useAI ? "bg-purple-600" : "bg-slate-700"
              )}
            >
              <span
                className={clsx(
                  "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                  options.useAI ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};