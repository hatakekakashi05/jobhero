'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, CheckCircle, AlertTriangle, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import useStore from '@/store/useStore';
import { ACCEPTED_FORMATS, LIMITS } from '@/lib/constants';

export default function ResumeUploader() {
  const { masterResume, setMasterResume, parsedSections, setParsedSections } = useStore();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      toast.error('Invalid file type or size. Max 5MB PDF/DOCX/TXT allowed.');
      return;
    }

    const file = acceptedFiles[0];
    if (!file) return;

    // Simulate upload and parse progress
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return prev;
        }
        return prev + 10;
      });
    }, 150);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse-resume', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to parse resume');

      const fileData = {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
        content: data.rawText,
        metadata: data.metadata,
      };

      setMasterResume(fileData);
      
      const sectionsDetected = {
        personal: true, // Assuming personal info is always partially detected by ATS
        summary: !!data.sections?.summary,
        experience: !!data.sections?.experience,
        education: !!data.sections?.education,
        skills: !!data.sections?.skills,
        projects: !!data.sections?.projects,
      };
      setParsedSections(sectionsDetected);

      setUploadProgress(100);
      toast.success('Resume uploaded and parsed successfully!');
    } catch (error) {
      toast.error('Failed to parse resume. Please try again.');
    } finally {
      clearInterval(interval);
      setTimeout(() => setIsUploading(false), 500);
    }
  }, [setMasterResume, setParsedSections]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'application/rtf': ['.rtf'],
      'text/plain': ['.txt'],
    },
    maxSize: LIMITS.MAX_RESUME_SIZE,
    multiple: false,
  });

  const removeFile = (e) => {
    e.stopPropagation();
    setMasterResume(null);
    setParsedSections(null);
    toast('Resume removed', { icon: '🗑️' });
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="card h-full flex flex-col">
      <div className="card-header">
        <h2 className="card-title flex items-center gap-2">
          <FileText size={20} className="text-accent-primary" />
          Master Resume
        </h2>
        <p className="text-sm text-text-secondary mt-1">
          Upload your base resume. We'll extract the text to use as context for tailoring.
        </p>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {!masterResume && !isUploading && (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-4 min-h-[250px]
              ${isDragActive ? 'border-accent-primary bg-accent-primary/5 scale-[1.02]' : 'border-glass hover:border-text-secondary hover:bg-white/5'}`}
          >
            <input {...getInputProps()} />
            <div className={`p-4 rounded-full ${isDragActive ? 'bg-accent-primary/20' : 'bg-bg-tertiary'}`}>
              <UploadCloud size={40} className={isDragActive ? 'text-accent-primary' : 'text-text-muted'} />
            </div>
            <div>
              <p className="text-lg font-medium mb-1">
                {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
              </p>
              <p className="text-sm text-text-secondary">
                or click to browse (PDF, DOCX, TXT max 5MB)
              </p>
            </div>
          </div>
        )}

        {isUploading && (
          <div className="flex flex-col items-center justify-center gap-6 p-8 min-h-[250px]">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-glass)" strokeWidth="8" />
                <motion.circle
                  cx="50" cy="50" r="45" fill="none" stroke="var(--accent-primary)" strokeWidth="8"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: "283", strokeDashoffset: "283" }}
                  animate={{ strokeDashoffset: 283 - (283 * uploadProgress) / 100 }}
                  transition={{ duration: 0.2 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-sm">
                {uploadProgress}%
              </div>
            </div>
            <div className="text-center">
              <p className="font-medium text-text-primary">Parsing Resume...</p>
              <p className="text-xs text-text-secondary mt-1">Extracting sections and text structure</p>
            </div>
          </div>
        )}

        {masterResume && !isUploading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-4"
          >
            <div className="bg-bg-tertiary border border-glass rounded-lg p-4 flex items-center justify-between group">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 bg-success/20 rounded-lg text-success">
                  <File size={24} />
                </div>
                <div className="overflow-hidden">
                  <p className="font-medium text-text-primary truncate">{masterResume.name}</p>
                  <p className="text-xs text-text-secondary">{formatSize(masterResume.size)}</p>
                </div>
              </div>
              <button
                onClick={removeFile}
                className="p-2 text-text-muted hover:text-danger hover:bg-danger/10 rounded-md transition-colors"
                title="Remove file"
              >
                <X size={18} />
              </button>
            </div>

            {parsedSections && (
              <div className="mt-2">
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2 text-text-secondary">
                  Parsed Sections
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(parsedSections).map(([section, found]) => (
                    <div key={section} className="flex items-center gap-2 text-sm">
                      {found ? (
                        <CheckCircle size={14} className="text-success" />
                      ) : (
                        <AlertTriangle size={14} className="text-warning" />
                      )}
                      <span className={`capitalize ${found ? 'text-text-primary' : 'text-text-muted'}`}>
                        {section}
                      </span>
                    </div>
                  ))}
                </div>
                {!parsedSections.projects && (
                   <p className="text-xs text-warning mt-3 bg-warning/10 p-2 rounded border border-warning/20">
                     Tip: We couldn't detect a Projects section. Consider adding one if applying for tech roles.
                   </p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
