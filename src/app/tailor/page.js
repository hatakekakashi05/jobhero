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

  const handleTailor = async () => {
    if (!analysis) return;
    
    setIsTailoring(true);
    
    try {
      // Mock API delay for AI generation
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockTailoredContent = `John Doe\nSoftware Engineer | j.doe@email.com\n\nSUMMARY\nResults-driven Software Engineer with 5+ years of experience specializing in React, Node.js, and modern web architectures. Proven ability to translate business requirements into scalable, high-performance applications. Adept at agile methodologies and cross-functional team collaboration.\n\nEXPERIENCE\nSenior Developer | TechCorp | 2021 - Present\n- Architected and developed a high-traffic e-commerce platform using React and Next.js, improving page load speeds by 40%.\n- Implemented responsive, mobile-first UI components, increasing mobile user engagement by 25%.\n- Mentored junior developers and led weekly code reviews to ensure code quality and best practices.\n- Integrated RESTful APIs and GraphQL to streamline data fetching and state management across the application.\n\nSKILLS\nFrontend: React, Next.js, TypeScript, Tailwind CSS, Redux\nBackend: Node.js, Express, PostgreSQL, MongoDB\nTools: Git, Docker, AWS, Webpack, Jest`;
      
      const mockCoverLetter = `Dear Hiring Manager,\n\nI am writing to express my strong interest in the Software Engineer position at your company. With a solid foundation in modern web development and a passion for building intuitive, scalable applications, I am confident in my ability to contribute effectively to your team.\n\nIn my recent role at TechCorp, I led the frontend development of a critical e-commerce platform using React and Next.js. My focus on performance optimization and user experience resulted in a 40% improvement in page load speeds and a significant increase in mobile engagement. I thrive in collaborative, agile environments and am dedicated to continuous learning and implementing best practices.\n\nI am particularly drawn to your company's innovative approach and the opportunity to work on challenging projects that make an impact. I look forward to the possibility of discussing how my skills and experiences align with your needs.\n\nThank you for considering my application.\n\nSincerely,\nJohn Doe`;

      setTailoredResume({
        content: mockTailoredContent,
        changesLog: [
          { original: "Built websites using React", new: "Architected and developed a high-traffic e-commerce platform using React and Next.js" },
          { original: "Worked on UI components", new: "Implemented responsive, mobile-first UI components, increasing mobile user engagement by 25%" }
        ]
      });
      
      setCoverLetter(mockCoverLetter);
      toast.success('Resume tailored successfully!');
    } catch (error) {
      toast.error('Failed to tailor resume');
    } finally {
      setIsTailoring(false);
    }
  };

  const handleApplyOnNaukri = () => {
    // Record to history
    addToHistory({
      jobTitle: 'Software Engineer', // Mock, would extract from JD
      company: 'Target Company',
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
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <FitScoreCard />
                <KeywordAnalysis />
                
                {!tailoredResume && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card bg-accent-primary/5 border-accent-primary/20">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-text-primary flex items-center gap-2">
                          <Sparkles size={18} className="text-accent-primary" />
                          Ready to Tailor
                        </h3>
                        <p className="text-sm text-text-secondary mt-1">Generate a customized resume addressing the missing keywords.</p>
                      </div>
                      <button onClick={handleTailor} className="btn btn-primary w-full sm:w-auto shrink-0 shadow-glow">
                        Auto-Tailor Resume
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {tailoredResume && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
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
