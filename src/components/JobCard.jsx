'use client';

import React, { useState } from 'react';
import { MapPin, IndianRupee, Briefcase, Clock, ExternalLink, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '@/store/useStore';

export default function JobCard({ job, onApply }) {
  const [expanded, setExpanded] = useState(false);
  const { applicationQueue } = useStore();
  
  const isQueued = applicationQueue.some(q => q.id === job.id);

  const getRelativeTime = (dateString) => {
    // Simple mock relative time
    return dateString || '2 days ago';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="card flex flex-col h-full transition-transform duration-300"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-text-primary line-clamp-1 group-hover:text-accent-primary transition-colors">
            {job.title}
          </h3>
          <p className="text-text-secondary text-sm mt-1">{job.companyName}</p>
        </div>
        {job.isEasyApply && (
          <span className="badge badge-success shrink-0 whitespace-nowrap text-[10px]">
            Quick Apply
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-y-2 gap-x-4 mb-4 text-sm text-text-muted">
        <div className="flex items-center gap-1">
          <Briefcase size={14} />
          {job.experience}
        </div>
        <div className="flex items-center gap-1">
          <IndianRupee size={14} />
          {job.salary || 'Not disclosed'}
        </div>
        <div className="flex items-center gap-1 line-clamp-1 w-full mt-1">
          <MapPin size={14} className="shrink-0" />
          <span className="truncate">{job.location}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {job.skills?.slice(0, 4).map((skill, idx) => (
          <span key={idx} className="tag text-[10px] py-0.5 px-2">
            {skill}
          </span>
        ))}
        {job.skills?.length > 4 && (
          <span className="tag text-[10px] py-0.5 px-2 bg-transparent border-dashed">
            +{job.skills.length - 4} more
          </span>
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-glass flex flex-col gap-3">
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden text-sm text-text-secondary"
            >
              <div className="p-3 bg-white/5 rounded-lg mb-3">
                <p className="line-clamp-4">{job.description}</p>
                <a href={job.url} target="_blank" rel="noopener noreferrer" className="text-accent-primary inline-flex items-center gap-1 mt-2 text-xs hover:underline">
                  View on Naukri <ExternalLink size={12} />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Clock size={12} />
            {getRelativeTime(job.postedDate)}
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-text-secondary hover:text-text-primary flex items-center gap-1"
          >
            {expanded ? 'Hide Details' : 'View Details'}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        <button 
          onClick={() => onApply(job)}
          disabled={isQueued}
          className={`btn w-full mt-2 ${isQueued ? 'bg-success/20 text-success border-success/30' : 'btn-primary'}`}
        >
          {isQueued ? (
            <>
              <CheckCircle size={16} /> Queued
            </>
          ) : (
            'Tailor & Apply'
          )}
        </button>
      </div>
    </motion.div>
  );
}
