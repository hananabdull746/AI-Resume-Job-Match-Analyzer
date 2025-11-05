
import React, { useState, useCallback, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';

import type { AnalysisResult } from './types';
import { parseFile } from './services/fileParserService';
import { analyzeResumeAndJob } from './services/geminiService';
import { FileUploadCard } from './components/FileUploadCard';
import { JobDescriptionCard } from './components/JobDescriptionCard';
import { ResultsDashboard } from './components/ResultsDashboard';
import { IconAnalyze, IconLogo } from './components/IconComponents';

const App: React.FC = () => {
  const [resume, setResume] = useState<{ name: string; text: string } | null>(null);
  const [jobDescription, setJobDescription] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const ai = useMemo(() => {
    if (!process.env.API_KEY) {
      return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }, []);

  const handleFileChange = useCallback(async (file: File, type: 'resume' | 'job') => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const text = await parseFile(file);
      if (type === 'resume') {
        setResume({ name: file.name, text });
      } else {
        setJobDescription(text);
      }
    } catch (err) {
      setError(`Error parsing ${file.name}. Please try again.`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAnalyzeClick = useCallback(async () => {
    if (!resume || !jobDescription || !ai) {
      setError('Please provide both a resume and a job description.');
      if (!ai) {
        setError('API Key is missing. Please configure your environment.');
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeResumeAndJob(ai, resume.text, jobDescription);
      setAnalysisResult(result);
    } catch (err: any) {
      console.error('Error during analysis:', err);
      setError(`An error occurred during analysis. ${err.message || 'Please check the console for details.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [resume, jobDescription, ai]);
  
  const handleReset = () => {
    setResume(null);
    setJobDescription('');
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  };

  const canAnalyze = resume !== null && jobDescription.trim() !== '';

  return (
    <div className="min-h-screen bg-slate-50 text-on-surface font-sans">
      <header className="bg-surface shadow-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <IconLogo className="h-8 w-8 text-primary" />
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 tracking-tight">
              AI Resume & Job Match Analyzer
            </h1>
          </div>
          { (resume || jobDescription) && (
             <button
              onClick={handleReset}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-dark"
            >
              Start Over
            </button>
          )}
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {!analysisResult ? (
          <div className="animate-fade-in space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Get your dream job faster.</h2>
              <p className="mt-4 text-lg leading-8 text-gray-600">Upload your resume and the job description to see how you match up.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <FileUploadCard
                title="Your Resume"
                onFileChange={(file) => handleFileChange(file, 'resume')}
                uploadedFile={resume}
                isLoading={isLoading}
              />
              <JobDescriptionCard
                onFileChange={(file) => handleFileChange(file, 'job')}
                onTextChange={setJobDescription}
                jobDescription={jobDescription}
                isLoading={isLoading}
              />
            </div>

            <div className="mt-8 flex justify-center">
              <button
                onClick={handleAnalyzeClick}
                disabled={!canAnalyze || isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 text-lg font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary-dark focus:ring-offset-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <IconAnalyze className="h-6 w-6" />
                    Analyze Match
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <ResultsDashboard result={analysisResult} onReset={handleReset} />
        )}
        
        {error && (
          <div className="mt-6 max-w-2xl mx-auto p-4 bg-red-100 border border-red-400 text-red-700 rounded-md animate-fade-in" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
