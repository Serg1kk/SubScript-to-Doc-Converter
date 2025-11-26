import { SrtEntry } from '../types';

export const parseSrt = async (file: File): Promise<SrtEntry[]> => {
  const text = await file.text();
  const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = normalizedText.split('\n\n');
  
  const entries: SrtEntry[] = [];

  for (const block of blocks) {
    const lines = block.trim().split('\n');
    if (lines.length >= 3) {
      // Basic SRT parsing logic
      // Line 1: ID
      // Line 2: Timecode (00:00:00,000 --> 00:00:02,000)
      // Line 3+: Text
      const id = lines[0].trim();
      const timecodeLine = lines[1].trim();
      const textLines = lines.slice(2);
      
      const timeMatch = timecodeLine.match(/(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/);
      
      if (timeMatch) {
        // Remove HTML tags often found in subtitles (<i>, <b>, <font>)
        const cleanText = textLines
          .join(' ')
          .replace(/<\/?[^>]+(>|$)/g, "") // Remove HTML tags
          .trim();

        if (cleanText) {
          entries.push({
            id,
            startTime: timeMatch[1],
            endTime: timeMatch[2],
            text: cleanText,
          });
        }
      }
    }
  }

  return entries;
};

export const extractRawText = (entries: SrtEntry[]): string => {
  return entries.map(e => e.text).join(' ');
};