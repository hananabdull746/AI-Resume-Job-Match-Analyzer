
import type { AnalysisResult } from '../types';

// These libraries are loaded from CDN
declare const jspdf: any;
declare const docx: any;

const generateDocumentContent = (result: AnalysisResult) => {
    return result.rewrittenResume
        .map(section => `## ${section.title}\n\n${section.content}`)
        .join('\n\n---\n\n');
};

export const exportAsPdf = (result: AnalysisResult) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    
    let y = 15;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 15;
    const maxWidth = doc.internal.pageSize.width - margin * 2;

    doc.setFontSize(18);
    doc.text("AI-Generated Resume Suggestions", margin, y);
    y += 10;

    result.rewrittenResume.forEach(section => {
        if (y > pageHeight - 40) { // check for new page
            doc.addPage();
            y = margin;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text(section.title, margin, y);
        y += 8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        const splitText = doc.splitTextToSize(section.content, maxWidth);
        
        splitText.forEach((line: string) => {
             if (y > pageHeight - 20) {
                doc.addPage();
                y = margin;
            }
            doc.text(line, margin, y);
            y += 6;
        });

        y += 10; // Spacing between sections
    });

    doc.save("ai-rewritten-resume.pdf");
};


export const exportAsDocx = (result: AnalysisResult) => {
    const { Document, Packer, Paragraph, TextRun, HeadingLevel } = docx;

    const sections = result.rewrittenResume.flatMap(section => {
        return [
            new Paragraph({
                heading: HeadingLevel.HEADING_2,
                children: [new TextRun(section.title)],
            }),
            ...section.content.split('\n').map(line => new Paragraph({
                children: [new TextRun(line)],
            })),
            new Paragraph({ children: [new TextRun("")] }), // for spacing
        ];
    });

    const doc = new Document({
        sections: [{
            properties: {},
            children: [
                new Paragraph({
                    heading: HeadingLevel.TITLE,
                    children: [new TextRun("AI-Generated Resume Suggestions")],
                }),
                new Paragraph({ children: [new TextRun("")] }),
                ...sections
            ],
        }],
    });

    Packer.toBlob(doc).then(blob => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'ai-rewritten-resume.docx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
};
