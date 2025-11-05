
import React, { useCallback, useState } from 'react';
import { IconCheckCircle, IconDocument, IconUpload } from './IconComponents';

interface FileUploadCardProps {
  title: string;
  onFileChange: (file: File) => void;
  uploadedFile: { name: string; text: string } | null;
  isLoading: boolean;
}

export const FileUploadCard: React.FC<FileUploadCardProps> = ({ title, onFileChange, uploadedFile, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.docx')) {
        onFileChange(file);
      } else {
        alert('Please upload a PDF or DOCX file.');
      }
    }
  }, [onFileChange]);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFile(e.dataTransfer.files);
  };

  return (
    <div className="bg-surface rounded-xl shadow-lg p-6 w-full animate-slide-up" style={{ animationDelay: '100ms' }}>
      <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
      {uploadedFile ? (
        <div className="flex items-center p-4 bg-green-50 border border-green-200 rounded-lg">
          <IconCheckCircle className="h-8 w-8 text-green-500 mr-4 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-800">Upload Successful</p>
            <p className="text-sm text-green-700 truncate">{uploadedFile.name}</p>
          </div>
        </div>
      ) : (
        <label
          htmlFor="file-upload"
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative block w-full rounded-lg border-2 border-dashed ${isDragging ? 'border-primary' : 'border-gray-300'} p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-dark focus:ring-offset-2 cursor-pointer transition-colors duration-200`}
        >
          <IconUpload className={`mx-auto h-12 w-12 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
          <span className="mt-2 block text-sm font-semibold text-gray-900">
            Drag and drop a file or click to upload
          </span>
          <span className="mt-1 block text-xs text-gray-500">PDF or DOCX</span>
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            className="sr-only"
            accept=".pdf,.docx"
            onChange={(e) => handleFile(e.target.files)}
            disabled={isLoading}
          />
        </label>
      )}
    </div>
  );
};
