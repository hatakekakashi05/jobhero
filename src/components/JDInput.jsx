'use client';

import React, { useRef, useEffect } from 'react';
import { AlignLeft, X, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import useStore from '@/store/useStore';
import { LIMITS } from '@/lib/constants';

export default function JDInput() {
  const { currentJD, setCurrentJD, masterResume, isAnalyzing, setIsAnalyzing, setAnalysis } = useStore();
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 400)}px`;
    }
  }, [currentJD]);

  const handlePaste = (e) => {
    e.preventDefault();
    // Strip HTML formatting on paste
    const text = (e.originalEvent || e).clipboardData.getData('text/plain');
    const newText = currentJD + text;
    if (newText.length > LIMITS.MAX_JD_LENGTH) {
      toast.error(`Job description too long. Trimmed to ${LIMITS.MAX_JD_LENGTH} chars.`);
      setCurrentJD(newText.slice(0, LIMITS.MAX_JD_LENGTH));
    } else {
      setCurrentJD(newText);
    }
  };

  const handleClear = () => {
    if (currentJD.length > 100) {
      if (window.confirm('Are you sure you want to clear the job description?')) {
        setCurrentJD('');
      }
    } else {
      setCurrentJD('');
    }
  };

  const handleAnalyze = async () => {
    if (!masterResume) {
      toast.error('Please upload your master resume first.');
      return;
    }
    
    if (currentJD.length < LIMITS.MIN_JD_LENGTH) {
      toast.error('Job description is too short to analyze effectively.');
      return;
    }

    setIsAnalyzing(true);
    
    try {
      // Mock API call to analyze match
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const mockAnalysis = {
        score: Math.floor(Math.random() * 40) + 50, // 50-90 score
        skillsMatch: Math.floor(Math.random() * 30) + 60,
        experienceMatch: Math.floor(Math.random() * 40) + 50,
        keywordMatch: Math.floor(Math.random() * 20) + 70,
        summary: "Your background aligns well with the core engineering requirements, but you may need to emphasize cloud infrastructure experience.",
        matchedKeywords: ['React', 'Node.js', 'TypeScript', 'REST APIs', 'Agile'],
        missingKeywords: ['AWS', 'Docker', 'Kubernetes', 'GraphQL'],
        recommendations: [
          { keyword: 'AWS', suggestion: 'Mention your experience deploying the e-commerce app on AWS EC2 in your latest project.' },
          { keyword: 'Docker', suggestion: 'Highlight how you used Docker for local development environments in your current role.' }
        ]
      };
      
      setAnalysis(mockAnalysis);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze job description.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleAnalyze();
    }
  };

  const charCount = currentJD.length;
  const isNearLimit = charCount > LIMITS.MAX_JD_LENGTH * 0.9;
  const isValid = charCount >= LIMITS.MIN_JD_LENGTH && masterResume;

  return (
    <div className="card h-full flex flex-col">
      <div className="card-header flex items-center justify-between">
        <div>
          <h2 className="card-title flex items-center gap-2">
            <AlignLeft size={20} className="text-accent-tertiary" />
            Job Description
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            Paste the target job description to analyze fit and tailor your resume.
          </p>
        </div>
        {charCount > 0 && (
          <button 
            onClick={handleClear}
            className="text-text-muted hover:text-danger p-1 rounded transition-colors"
            title="Clear text"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-4">
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            value={currentJD}
            onChange={(e) => setCurrentJD(e.target.value.slice(0, LIMITS.MAX_JD_LENGTH))}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            placeholder="Paste job requirements, responsibilities, and qualifications here..."
            className="textarea w-full h-full min-h-[200px] resize-none"
          />
          <div className={`absolute bottom-3 right-3 text-xs font-medium px-2 py-1 rounded bg-bg-main/50 backdrop-blur ${isNearLimit ? 'text-warning' : 'text-text-muted'}`}>
            {charCount} / {LIMITS.MAX_JD_LENGTH}
          </div>
        </div>
        
        <button
          onClick={handleAnalyze}
          disabled={!isValid || isAnalyzing}
          className="btn btn-primary w-full shadow-glow"
        >
          {isAnalyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              Analyzing Fit...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze Match
            </>
          )}
        </button>
        
        <p className="text-center text-xs text-text-muted">
          Press <kbd className="bg-white/10 px-1.5 py-0.5 rounded font-mono text-[10px]">Ctrl</kbd> + <kbd className="bg-white/10 px-1.5 py-0.5 rounded font-mono text-[10px]">Enter</kbd> to analyze
        </p>
      </div>
    </div>
  );
}
