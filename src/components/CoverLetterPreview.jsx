'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Copy, Check, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import useStore from '@/store/useStore';

export default function CoverLetterPreview() {
  const { coverLetter, isTailoring } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  React.useEffect(() => {
    if (coverLetter) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setContent(coverLetter);
    }
  }, [coverLetter]);

  if (isTailoring || !coverLetter) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    toast.success('Cover letter copied');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="card flex flex-col h-[500px]"
    >
      <div className="card-header border-b border-glass pb-4 flex items-center justify-between">
        <h2 className="card-title flex items-center gap-2 m-0 text-lg">
          <FileText size={18} className="text-accent-secondary" />
          AI Cover Letter
        </h2>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setIsEditing(!isEditing)} 
            className={`btn btn-sm ${isEditing ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Edit3 size={14} />
            {isEditing ? 'Save' : 'Edit'}
          </button>
          <button onClick={handleCopy} className="btn btn-secondary btn-sm" title="Copy text">
            {isCopied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
          </button>
        </div>
      </div>

      <div className="flex-1 mt-4 overflow-hidden">
        {isEditing ? (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-full p-4 bg-bg-tertiary border border-glass rounded-lg text-sm font-body leading-relaxed resize-none focus:outline-none focus:border-accent-primary"
            spellCheck="false"
          />
        ) : (
          <div className="h-full overflow-y-auto pr-2 bg-white/5 p-6 rounded-lg border border-glass font-body text-sm leading-relaxed whitespace-pre-wrap">
            {content}
          </div>
        )}
      </div>
    </motion.div>
  );
}
