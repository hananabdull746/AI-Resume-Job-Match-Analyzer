
import { GoogleGenAI, Type } from '@google/genai';
import type { AnalysisResult } from '../types';

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    matchScore: {
      type: Type.INTEGER,
      description: "A score from 0 to 100 representing the compatibility of the resume with the job description."
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of key strengths from the resume that align with the job description."
    },
    gaps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of skill gaps or missing keywords in the resume compared to the job description."
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Actionable suggestions for improving the resume's phrasing, formatting, or content to better match the job."
    },
    rewrittenResume: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The title of the rewritten resume section (e.g., 'Professional Summary', 'Key Skills')." },
          content: { type: Type.STRING, description: "The rewritten content for that specific resume section, tailored to the job description." }
        },
        required: ['title', 'content']
      },
      description: "Specific sections of the resume rewritten to better align with the job description."
    }
  },
  required: ['matchScore', 'strengths', 'gaps', 'suggestions', 'rewrittenResume']
};

export const analyzeResumeAndJob = async (ai: GoogleGenAI, resumeText: string, jobDescriptionText: string): Promise<AnalysisResult> => {
  const model = 'gemini-2.5-pro';
  
  const prompt = `
    Analyze the following resume and job description. Provide a detailed analysis based on the provided JSON schema.

    **My Resume:**
    ---
    ${resumeText}
    ---

    **Job Description:**
    ---
    ${jobDescriptionText}
    ---

    **Analysis Instructions:**
    1.  **Match Score:** Calculate a compatibility score from 0-100. A score of 100 means a perfect match.
    2.  **Strengths:** Identify and list the top 3-5 key strengths and experiences from the resume that directly match the most important requirements of the job description.
    3.  **Gaps:** Pinpoint the most critical skills, keywords, or qualifications mentioned in the job description that are missing or not emphasized enough in the resume.
    4.  **Suggestions:** Provide specific, actionable advice on how to improve the resume. This could include adding missing skills, using different action verbs, or reformatting sections for better impact.
    5.  **Rewritten Resume:** Rewrite 1-3 key sections of the resume (like the 'Summary' or a specific 'Experience' bullet point) to be highly tailored to the job description. Each rewritten section should have a clear title.

    Produce the output in a valid JSON format according to the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as AnalysisResult;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get analysis from AI. The model may have returned an invalid response.");
  }
};
