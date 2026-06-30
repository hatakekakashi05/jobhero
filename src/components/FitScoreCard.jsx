'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Target } from 'lucide-react';
import useStore from '@/store/useStore';

export default function FitScoreCard() {
  const { analysis } = useStore();
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (analysis?.score) {
      // Animate score from 0 to actual value
      let start = 0;
      const end = analysis.score;
      const duration = 1500;
      const increment = end / (duration / 16); // 60fps
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setDisplayScore(end);
          clearInterval(timer);
        } else {
          setDisplayScore(Math.floor(start));
        }
      }, 16);
      
      return () => clearInterval(timer);
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplayScore(0);
    }
  }, [analysis?.score]);

  if (!analysis) return null;

  const scoreColor = analysis.score >= 75 ? 'var(--success)' : analysis.score >= 50 ? 'var(--warning)' : 'var(--danger)';
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (analysis.score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="card-header pb-2 border-none">
        <h2 className="card-title flex items-center gap-2">
          <Target size={20} className="text-accent-primary" />
          AI Fit Score
        </h2>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-8 pt-2">
        {/* Circular Progress */}
        <div className="relative w-40 h-40 flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
            {/* Background circle */}
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke="var(--bg-tertiary)"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <motion.circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke={scoreColor}
              strokeWidth="12"
              strokeLinecap="round"
              initial={{ strokeDasharray: circumference, strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              style={{ filter: `drop-shadow(0 0 6px ${scoreColor}40)` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-heading font-bold" style={{ color: scoreColor }}>
              {displayScore}
            </span>
            <span className="text-xs text-text-muted mt-1 uppercase tracking-wider">Out of 100</span>
          </div>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 w-full flex flex-col gap-4">
          <div className="text-sm text-text-secondary leading-relaxed mb-2 bg-white/5 p-3 rounded-lg border border-glass">
            "{analysis.summary}"
          </div>
          
          <div className="space-y-3">
            <BreakdownBar label="Skills Match" value={analysis.skillsMatch} color="var(--accent-primary)" />
            <BreakdownBar label="Experience Match" value={analysis.experienceMatch} color="var(--accent-secondary)" />
            <BreakdownBar label="Keyword Relevance" value={analysis.keywordMatch} color="var(--accent-tertiary)" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function BreakdownBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-text-primary font-medium">{label}</span>
        <span className="text-text-secondary">{value}%</span>
      </div>
      <div className="h-2 w-full bg-bg-tertiary rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
