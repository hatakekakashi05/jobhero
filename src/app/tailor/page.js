'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, FileText, Send, Sparkles } from 'lucide-react';
import useStore from '@/store/useStore';
import toast from 'react-hot-toast';

import ResumeUploader from '@/components/ResumeUploader';
import JDInput from '@/components/JDInput';
import FitScoreCard from '@/components/FitScoreCard';
import KeywordAnalysis from '@/components/KeywordAnalysis';
import TailoredPreview from '@/components/TailoredPreview';
import CoverLetterPreview from '@/components/CoverLetterPreview';
import DownloadButton from '@/components/DownloadButton';

export default function TailorWorkspace() {
  const { masterResume, currentJD, analysis, tailoredResume, setIsTailoring, setTailoredResume, setCoverLetter, addToHistory } = useStore();
  let currentStep = 1;
  if (tailoredResume) currentStep = 4;
  else if (analysis) currentStep = 3;
  else if (masterResume && currentJD.length > 50) currentStep = 2;

  const steps = [
    { num: 1, label: 'Upload & Input' },
    { num: 2, label: 'Analyze Match' },
    { num: 3, label: 'Tailor Content' },
    { num: 4, label: 'Review & Apply' },
  ];

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');

  const handleTailor = async () => {
    if (!analysis) return;
    
    setIsTailoring(true);
    
    try {
      const response = await fetch('/api/tailor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gemini-Key': useStore.getState().settings?.geminiApiKey || ''
        },
        body: JSON.stringify({
          resumeText: masterResume.content || '',
          jdText: currentJD,
          analysis,
          company: company || 'Target Company',
          role: role || 'Target Role'
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to tailor resume');

      setTailoredResume(data.tailoredResume);
      setCoverLetter(data.coverLetter);
      toast.success('Resume tailored successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to tailor resume');
    } finally {
      setIsTailoring(false);
    }
  };

  const handleApplyOnNaukri = () => {
    // Record to history
    addToHistory({
      jobTitle: role || 'Software Engineer',
      company: company || 'Target Company',
      score: analysis?.score || 0,
      status: 'queued'
    });
    toast.success('Added to Naukri application queue!');
  };

  return (
    <div className="container py-8 max-w-[1400px]">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-2">Tailoring Workspace</h1>
        <p className="text-text-secondary">Analyze your fit and generate a perfectly tailored resume for any job description.</p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-4 hide-scrollbar">
        {steps.map((step, idx) => (
          <div key={step.num} className="flex items-center flex-1 min-w-[120px]">
            <div className="flex flex-col items-center gap-2 relative z-10">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium border-2 transition-all duration-300
                  ${currentStep > step.num ? 'bg-success border-success text-white' : 
                    currentStep === step.num ? 'bg-accent-primary/20 border-accent-primary text-accent-primary shadow-glow' : 
                    'bg-bg-tertiary border-glass text-text-muted'}
                `}
              >
                {currentStep > step.num ? <Check size={18} /> : step.num}
              </div>
              <span className={`text-xs whitespace-nowrap font-medium ${currentStep >= step.num ? 'text-text-primary' : 'text-text-muted'}`}>
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-2 bg-bg-tertiary relative">
                <motion.div 
                  className="absolute top-0 left-0 h-full bg-success"
                  initial={{ width: 0 }}
                  animate={{ width: currentStep > step.num ? '100%' : '0%' }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Inputs */}
        <div className="space-y-6 flex flex-col h-full">
          <div className="flex-none">
            <ResumeUploader />
          </div>
          <div className="flex-1 min-h-[400px]">
            <JDInput />
          </div>
        </div>

        {/* Right Column: Results & Actions */}
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {!analysis && !tailoredResume && (
              <motion.div 
                key="awaiting"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="card h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border-dashed"
              >
                <div className="w-16 h-16 bg-bg-tertiary rounded-full flex items-center justify-center mb-4 border border-glass">
                  <Sparkles size={24} className="text-text-muted" />
                </div>
                <h3 className="text-lg font-medium text-text-primary mb-2">Awaiting Analysis</h3>
                <p className="text-sm text-text-secondary max-w-sm">
                  Upload your master resume and paste a job description on the left to see your match score and tailor your resume.
                </p>
              </motion.div>
            )}

            {analysis && (
              <motion.div
                key="analysis"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <FitScoreCard />
                <KeywordAnalysis />
                
                {!tailoredResume && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card bg-accent-primary/5 border-accent-primary/20 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-glass pb-4">
                      <div>
                        <label className="block text-xs text-text-secondary mb-1">Target Company (Optional)</label>
                        <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Google" className="input w-full text-sm h-10" />
                      </div>
                      <div>
                        <label className="block text-xs text-text-secondary mb-1">Target Role (Optional)</label>
                        <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Software Engineer" className="input w-full text-sm h-10" />
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-text-primary flex items-center gap-2">
                          <Sparkles size={18} className="text-accent-primary" />
                          Ready to Tailor
                        </h3>
                        <p className="text-sm text-text-secondary mt-1">Generate a customized resume addressing the missing keywords.</p>
                      </div>
                      <button onClick={handleTailor} disabled={isTailoring} className="btn btn-primary w-full sm:w-auto shrink-0 shadow-glow">
                        {isTailoring ? 'Tailoring...' : 'Auto-Tailor Resume'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {tailoredResume && (
              <motion.div
                key="tailored"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <TailoredPreview />
                <CoverLetterPreview />
                
                <div className="card bg-success/5 border-success/20">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="font-medium text-text-primary flex items-center gap-2">
                        <Send size={18} className="text-success" />
                        Apply via JobHero
                      </h3>
                      <p className="text-sm text-text-secondary mt-1">Add to queue for automatic submission on Naukri.</p>
                    </div>
                    <button onClick={handleApplyOnNaukri} className="btn btn-primary bg-success hover:bg-success hover:shadow-[0_4px_15px_rgba(16,185,129,0.4)] border-none w-full sm:w-auto">
                      Queue Application
                    </button>
                  </div>
                </div>
                
                <DownloadButton />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
