
export interface AnalysisResult {
  matchScore: number;
  strengths: string[];
  gaps: string[];
  suggestions: string[];
  rewrittenResume: {
    title: string;
    content: string;
  }[];
}
