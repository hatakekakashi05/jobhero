'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Edit3, Copy, Check, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import useStore from '@/store/useStore';

export default function TailoredPreview() {
  const { tailoredResume, isTailoring } = useStore();
  const [activeTab, setActiveTab] = useState('preview'); // 'preview', 'diff', 'edit'
  const [isCopied, setIsCopied] = useState(false);
  const [editedContent, setEditedContent] = useState('');

  // When tailored resume is updated in store, sync to local edit state
  React.useEffect(() => {
    if (tailoredResume?.content) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEditedContent(tailoredResume.content);
    }
  }, [tailoredResume]);

  if (isTailoring) {
    return (
      <div className="card h-full min-h-[500px] flex flex-col items-center justify-center p-8">
        <div className="relative w-16 h-16 mb-6">
          <div className="absolute inset-0 border-4 border-accent-secondary rounded-full opacity-20 scale-125"></div>
          <div className="w-full h-full border-4 border-t-accent-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-accent-primary" size={20} />
        </div>
        <h3 className="text-lg font-medium text-text-primary mb-2">Tailoring your resume...</h3>
        <p className="text-sm text-text-secondary text-center max-w-md">
          Our AI is rewriting your bullet points to highlight skills that match the job description, while preserving your actual experience.
        </p>
        <div className="w-64 h-2 bg-bg-tertiary rounded-full mt-6 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 bg-gradient-primary w-1/2 rounded-full animate-[shimmer_1.5s_infinite_linear]"></div>
        </div>
      </div>
    );
  }

  if (!tailoredResume) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(editedContent);
    setIsCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex flex-col h-[700px]"
    >
      <div className="card-header border-b border-glass pb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="card-title m-0">Tailored Resume</h2>
        
        <div className="flex bg-bg-tertiary p-1 rounded-lg border border-glass">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors ${
              activeTab === 'preview' ? 'bg-white/10 text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Eye size={14} /> Preview
          </button>
          <button
            onClick={() => setActiveTab('diff')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors ${
              activeTab === 'diff' ? 'bg-white/10 text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Sparkles size={14} /> Changes
          </button>
          <button
            onClick={() => setActiveTab('edit')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors ${
              activeTab === 'edit' ? 'bg-white/10 text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Edit3 size={14} /> Edit
          </button>
        </div>
        
        <button onClick={handleCopy} className="btn btn-secondary btn-sm" title="Copy text">
          {isCopied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
        </button>
      </div>

      <div className="flex-1 overflow-hidden mt-4">
        {activeTab === 'preview' && (
          <div className="h-full overflow-y-auto pr-2 bg-white/5 p-6 rounded-lg border border-glass font-body text-sm leading-relaxed whitespace-pre-wrap">
            {editedContent}
          </div>
        )}

        {activeTab === 'edit' && (
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="w-full h-full p-6 bg-bg-tertiary border border-glass rounded-lg text-sm font-body leading-relaxed resize-none focus:outline-none focus:border-accent-primary transition-colors"
            spellCheck="false"
          />
        )}

        {activeTab === 'diff' && (
          <div className="h-full overflow-y-auto pr-2 flex flex-col gap-4">
            <div className="p-4 bg-info/10 border border-info/20 rounded-lg text-sm text-text-primary">
              <p className="font-medium mb-1 flex items-center gap-2">
                <Sparkles size={16} className="text-info" />
                AI Modifications
              </p>
              <p className="text-text-secondary text-xs">These are the specific bullet points that were rewritten to align better with the job description.</p>
            </div>
            
            {tailoredResume.changesLog?.map((change, idx) => (
              <div key={idx} className="border border-glass rounded-lg overflow-hidden">
                <div className="p-3 bg-danger/10 border-b border-glass line-through text-text-secondary text-sm">
                  <span className="text-xs font-bold text-danger mr-2 uppercase block mb-1">Original</span>
                  {change.original}
                </div>
                <div className="p-3 bg-success/10 text-text-primary text-sm">
                  <span className="text-xs font-bold text-success mr-2 uppercase block mb-1">Tailored</span>
                  {change.new}
                </div>
              </div>
            ))}
            
            {(!tailoredResume.changesLog || tailoredResume.changesLog.length === 0) && (
              <div className="text-center text-text-muted mt-10">No specific changes logged.</div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
