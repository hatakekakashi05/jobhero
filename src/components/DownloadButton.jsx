'use client';

import React, { useState } from 'react';
import { Download, File, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useStore from '@/store/useStore';

export default function DownloadButton() {
  const { tailoredResume, isTailoring } = useStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [fileSize, setFileSize] = useState(null);

  if (!tailoredResume || isTailoring) return null;

  const handleDownload = async (format) => {
    if (format === 'pdf') {
      toast.error('PDF generation is not supported yet. Please download as DOCX.');
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/generate-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: tailoredResume.content,
          type: 'resume'
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate document');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Tailored_Resume.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      const kbSize = Math.round(blob.size / 1024);
      setFileSize(kbSize);
      
      if (kbSize > 300) {
        toast.warning('File size is over 300KB. Some ATS might have issues.');
      }
      
      toast.success(`Resume downloaded as DOCX`);
    } catch (error) {
      toast.error(error.message || 'Failed to generate document');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="card mt-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-medium text-text-primary flex items-center gap-2">
            <File size={18} className="text-accent-primary" />
            Ready to Apply
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            Download your tailored resume or proceed to apply directly.
            {fileSize && <span className="ml-2 text-xs text-text-muted">(Last generated: {fileSize} KB)</span>}
          </p>
        </div>
        
        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={() => handleDownload('pdf')}
            disabled={isGenerating}
            className="btn btn-secondary flex-1 sm:flex-none"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            PDF
          </button>
          <button 
            onClick={() => handleDownload('docx')}
            disabled={isGenerating}
            className="btn btn-primary flex-1 sm:flex-none"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            DOCX
          </button>
        </div>
      </div>
    </div>
  );
}
