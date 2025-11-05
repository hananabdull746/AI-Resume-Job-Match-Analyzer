
import React, { useState, useRef } from 'react';
import type { AnalysisResult } from '../types';
import { exportAsPdf, exportAsDocx } from '../services/exportService';
import { ScoreGauge } from './ScoreGauge';
import { IconCheck, IconCopy, IconDocumentDownload, IconLightbulb, IconX } from './IconComponents';

interface ResultsDashboardProps {
  result: AnalysisResult;
  onReset: () => void;
}

const ResultCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-surface rounded-xl shadow-lg p-6">
        <div className="flex items-center mb-4">
            {icon}
            <h3 className="ml-3 text-lg font-semibold text-gray-800">{title}</h3>
        </div>
        {children}
    </div>
);

const RewrittenSection: React.FC<{ title: string; content: string; }> = ({ title, content }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-md text-gray-700">{title}</h4>
                <button
                    onClick={handleCopy}
                    className="text-sm font-medium text-primary hover:text-primary-dark flex items-center gap-1.5 transition"
                    title="Copy to clipboard"
                >
                    {copied ? <IconCheck className="h-4 w-4 text-secondary"/> : <IconCopy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                </button>
            </div>
            <p className="text-sm text-gray-600 whitespace-pre-wrap font-mono">{content}</p>
        </div>
    );
};

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ result, onReset }) => {
  return (
    <div className="space-y-8 animate-fade-in">
        <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Analysis Complete</h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">Here's how your resume stacks up against the job description.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1 bg-surface rounded-xl shadow-lg p-6 flex flex-col items-center justify-center">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Compatibility Score</h3>
                <ScoreGauge score={result.matchScore} />
            </div>
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <ResultCard title="Strengths" icon={<IconCheck className="h-6 w-6 text-green-500"/>}>
                     <ul className="space-y-2 text-sm text-gray-600">
                        {result.strengths.map((item, i) => <li key={i} className="flex items-start"><span className="text-green-500 mr-2 mt-1">✓</span><span>{item}</span></li>)}
                    </ul>
                </ResultCard>
                 <ResultCard title="Skill Gaps" icon={<IconX className="h-6 w-6 text-red-500"/>}>
                    <ul className="space-y-2 text-sm text-gray-600">
                        {result.gaps.map((item, i) => <li key={i} className="flex items-start"><span className="text-red-500 mr-2 mt-1">✗</span><span>{item}</span></li>)}
                    </ul>
                </ResultCard>
            </div>
        </div>

        <ResultCard title="Improvement Suggestions" icon={<IconLightbulb className="h-6 w-6 text-yellow-500"/>}>
            <ul className="space-y-3 text-sm text-gray-700">
                {result.suggestions.map((item, i) => <li key={i} className="p-3 bg-yellow-50 rounded-md border border-yellow-200">{item}</li>)}
            </ul>
        </ResultCard>

        <ResultCard title="Rewritten Resume Sections" icon={<IconDocumentDownload className="h-6 w-6 text-blue-500"/>}>
            <p className="text-sm text-gray-500 mb-4">
                Here are AI-powered suggestions for your resume, tailored to this job. You can copy them individually or export the full set.
            </p>
            {result.rewrittenResume.map((section, i) => (
                <RewrittenSection key={i} title={section.title} content={section.content} />
            ))}
            <div className="flex flex-wrap gap-4 mt-6">
                <button onClick={() => exportAsDocx(result)} className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                    Export as DOCX
                </button>
                <button onClick={() => exportAsPdf(result)} className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                    Export as PDF
                </button>
            </div>
        </ResultCard>
        
        <div className="pt-6 border-t text-center">
            <button
                onClick={onReset}
                className="px-6 py-2 text-sm font-medium text-primary-dark bg-primary-dark/10 rounded-md hover:bg-primary-dark/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-dark"
            >
              Analyze Another
            </button>
        </div>
    </div>
  );
};
