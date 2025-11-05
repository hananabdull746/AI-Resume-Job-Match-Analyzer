
import React, { useCallback, useState } from 'react';
import { IconCheckCircle, IconUpload } from './IconComponents';

interface JobDescriptionCardProps {
  onFileChange: (file: File) => void;
  onTextChange: (text: string) => void;
  jobDescription: string;
  isLoading: boolean;
}

export const JobDescriptionCard: React.FC<JobDescriptionCardProps> = ({ onFileChange, onTextChange, jobDescription, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.docx') || file.type.startsWith('text/')) {
        onFileChange(file);
      } else {
        alert('Please upload a PDF, DOCX, or text file.');
      }
    }
  }, [onFileChange]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFile(e.dataTransfer.files);
  };
  
  return (
    <div className="bg-surface rounded-xl shadow-lg p-6 w-full animate-slide-up" style={{ animationDelay: '200ms' }}>
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Job Description</h3>
      <div 
        className={`relative transition-all duration-300 ${isDragging ? 'ring-2 ring-primary ring-offset-2 rounded-lg' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <textarea
          value={jobDescription}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Paste the job description here, or drag and drop a file."
          className="block w-full h-48 p-4 border border-gray-300 rounded-lg shadow-sm focus:ring-primary focus:border-primary sm:text-sm resize-none disabled:bg-gray-100"
          disabled={isLoading}
        />
        <div className="absolute bottom-2 right-2">
            <label htmlFor="job-file-upload" className="cursor-pointer text-gray-400 hover:text-primary transition-colors">
                <IconUpload className="h-6 w-6"/>
                <input
                    id="job-file-upload"
                    type="file"
                    className="sr-only"
                    accept=".pdf,.docx,.txt"
                    onChange={(e) => handleFile(e.target.files)}
                    disabled={isLoading}
                />
            </label>
        </div>
      </div>
    </div>
  );
};
