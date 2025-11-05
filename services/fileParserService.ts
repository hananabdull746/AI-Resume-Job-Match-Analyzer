
// This is required to use pdf.js from a CDN in TypeScript
declare const pdfjsLib: any;
declare const mammoth: any;

/**
 * Parses the content of a File object (PDF or DOCX).
 * @param file The file to parse.
 * @returns A promise that resolves with the text content of the file.
 */
export const parseFile = async (file: File): Promise<string> => {
  const fileType = file.type;
  const arrayBuffer = await file.arrayBuffer();

  if (fileType === 'application/pdf') {
    return parsePdf(arrayBuffer);
  } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
    return parseDocx(arrayBuffer);
  } else {
    throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
  }
};

const parsePdf = async (arrayBuffer: ArrayBuffer): Promise<string> => {
  // pdf.js is loaded from a CDN
  if (typeof pdfjsLib === 'undefined') {
    throw new Error('pdf.js library is not loaded.');
  }
  
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += pageText + '\n';
  }

  return fullText;
};

const parseDocx = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    // mammoth.js is loaded from a CDN
    if (typeof mammoth === 'undefined') {
        throw new Error('mammoth.js library is not loaded.');
    }
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
};
