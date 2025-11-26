export enum FileStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export enum OutputFormat {
  DOCX = 'DOCX',
  PDF = 'PDF',
}

export interface UploadedFile {
  id: string;
  file: File;
  status: FileStatus;
  originalName: string;
  convertedUrl?: string;
  error?: string;
}

export interface ProcessingOptions {
  format: OutputFormat;
  useAI: boolean; // Use Gemini to format text
  removeTimestamps: boolean;
}

export interface SrtEntry {
  id: string;
  startTime: string;
  endTime: string;
  text: string;
}