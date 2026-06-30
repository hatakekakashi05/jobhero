import { Document, Paragraph, TextRun, Packer, HeadingLevel, AlignmentType } from 'docx';

export async function generateResumeDOCX(tailoredResume) {
    if (!tailoredResume) throw new Error('Resume content is required');

    const sections = tailoredResume.split('\n\n');
    const children = [];

    for (const section of sections) {
        const lines = section.split('\n');
        for (let i = 0; i < lines.length; i++) {
            let line = lines[i].trim();
            if (!line) continue;

            // Simple heuristic for headers (all caps or short lines without punctuation at the end)
            const isHeader = (line.toUpperCase() === line || (line.length < 40 && !line.endsWith('.') && i === 0)) && !line.startsWith('-');
            
            if (isHeader) {
                children.push(
                    new Paragraph({
                        text: line,
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 240, after: 120 }
                    })
                );
            } else if (line.startsWith('-') || line.startsWith('•')) {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: line.substring(1).trim(),
                                font: 'Calibri',
                                size: 22
                            })
                        ],
                        bullet: { level: 0 },
                        spacing: { after: 60 }
                    })
                );
            } else {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: line,
                                font: 'Calibri',
                                size: 22
                            })
                        ],
                        spacing: { after: 120 }
                    })
                );
            }
        }
    }

    const doc = new Document({
        styles: {
            default: {
                document: {
                    run: { font: 'Calibri', size: 22 },
                },
                heading1: {
                    run: { font: 'Calibri', size: 28, bold: true, color: '000000' },
                    paragraph: { spacing: { before: 240, after: 120 } }
                }
            }
        },
        sections: [{
            properties: {
                page: {
                    margin: { top: '1in', right: '1in', bottom: '1in', left: '1in' }
                }
            },
            children
        }]
    });

    const buffer = await Packer.toBuffer(doc);
    if (buffer.length > 300 * 1024) {
        console.warn('Generated DOCX exceeds 300KB limit recommended for some ATS');
    }
    return buffer;
}

export async function generateCoverLetterDOCX(coverLetter, applicantName) {
    if (!coverLetter) throw new Error('Cover letter content is required');

    const lines = coverLetter.split('\n');
    const children = [];

    if (applicantName) {
        children.push(
            new Paragraph({
                children: [new TextRun({ text: applicantName, bold: true, size: 28, font: 'Calibri' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 240 }
            })
        );
    }

    for (const line of lines) {
        if (!line.trim()) continue;
        children.push(
            new Paragraph({
                children: [new TextRun({ text: line.trim(), font: 'Calibri', size: 22 })],
                spacing: { after: 120 }
            })
        );
    }

    const doc = new Document({
        sections: [{
            properties: {
                page: { margin: { top: '1in', right: '1in', bottom: '1in', left: '1in' } }
            },
            children
        }]
    });

    return await Packer.toBuffer(doc);
}
