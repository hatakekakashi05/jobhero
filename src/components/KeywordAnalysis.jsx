'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Check, X, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import useStore from '@/store/useStore';

export default function KeywordAnalysis() {
  const { analysis } = useStore();
  const [expandedRec, setExpandedRec] = useState(null);

  if (!analysis) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="card"
    >
      <div className="card-header border-none pb-2">
        <h2 className="card-title flex items-center gap-2">
          <Key size={20} className="text-warning" />
          Keyword Analysis
        </h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-4">
        {/* Matched Keywords */}
        <div>
          <h3 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
            <Check size={16} className="text-success" />
            Matched Keywords
          </h3>
          <motion.div 
            variants={containerVariants} 
            initial="hidden" 
            animate="show" 
            className="flex flex-wrap gap-2"
          >
            {analysis.matchedKeywords.length > 0 ? (
              analysis.matchedKeywords.map((kw, i) => (
                <motion.span key={i} variants={itemVariants} className="tag tag-match">
                  {kw}
                </motion.span>
              ))
            ) : (
              <span className="text-sm text-text-muted">No key skills matched.</span>
            )}
          </motion.div>
        </div>

        {/* Missing Keywords */}
        <div>
          <h3 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
            <X size={16} className="text-danger" />
            Missing Keywords
          </h3>
          <motion.div 
            variants={containerVariants} 
            initial="hidden" 
            animate="show" 
            className="flex flex-wrap gap-2"
          >
            {analysis.missingKeywords.length > 0 ? (
              analysis.missingKeywords.map((kw, i) => (
                <motion.span key={i} variants={itemVariants} className="tag tag-missing opacity-80">
                  {kw}
                </motion.span>
              ))
            ) : (
              <span className="text-sm text-success">Excellent! No missing critical keywords.</span>
            )}
          </motion.div>
        </div>
      </div>

      {/* Recommendations */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div className="mt-8 pt-6 border-t border-glass">
          <h3 className="text-sm font-medium text-text-secondary mb-4 flex items-center gap-2">
            <Lightbulb size={16} className="text-accent-tertiary" />
            AI Suggestions to Improve Score
          </h3>
          <div className="space-y-3">
            {analysis.recommendations.map((rec, i) => (
              <div key={i} className="bg-bg-tertiary border border-glass rounded-lg overflow-hidden transition-colors hover:border-border-light">
                <button
                  className="w-full text-left p-3 flex items-center justify-between text-sm font-medium"
                  onClick={() => setExpandedRec(expandedRec === i ? null : i)}
                >
                  <div className="flex items-center gap-3">
                    <span className="tag tag-recommend bg-info/20 text-info text-xs py-0.5">{rec.keyword}</span>
                    <span className="text-text-primary">Add this missing keyword</span>
                  </div>
                  {expandedRec === i ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
                </button>
                <AnimatePresence>
                  {expandedRec === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-3 pt-0 text-sm text-text-secondary bg-white/5 border-t border-glass italic">
                        " {rec.suggestion} "
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
