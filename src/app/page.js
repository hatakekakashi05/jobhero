'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Target, Send, Activity, ArrowRight, Briefcase } from 'lucide-react';
import Link from 'next/link';
import useStore from '@/store/useStore';
import SetupWizard from '@/components/SetupWizard';
import StatusBadge from '@/components/StatusBadge';
import { ROUTES } from '@/lib/constants';

export default function Dashboard() {
  const { isSetupComplete, history, applicationQueue, masterResume } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (!isSetupComplete) {
    return <SetupWizard />;
  }

  // Calculate stats
  const totalTailored = history.length;
  const avgScore = history.length > 0 
    ? Math.round(history.reduce((acc, curr) => acc + (curr.score || 0), 0) / history.length) 
    : 0;
  const totalApplied = history.filter(h => h.status === 'applied').length;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="container py-8">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 relative"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl bg-gradient-glow opacity-30 blur-[100px] -z-10 rounded-full"></div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4">
          Your AI <span className="text-gradient">Job Application</span> Copilot
        </h1>
        <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-8">
          JobHero analyzes job descriptions, automatically tailors your resume for maximum ATS compatibility, and handles Naukri applications while you sleep.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href={ROUTES.TAILOR} className="btn btn-primary px-8 py-3 text-base shadow-glow">
            Tailor New Resume <ArrowRight size={18} />
          </Link>
          <Link href={ROUTES.JOBS} className="btn btn-secondary px-8 py-3 text-base">
            Browse Jobs <Briefcase size={18} />
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
      >
        <motion.div variants={itemVariants} className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 duration-300">
            <FileText size={64} />
          </div>
          <p className="text-text-secondary font-medium mb-1">Resumes Tailored</p>
          <h3 className="text-3xl font-heading font-bold text-text-primary">{totalTailored}</h3>
          <p className="text-xs text-text-muted mt-2">Total across all sessions</p>
        </motion.div>

        <motion.div variants={itemVariants} className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 duration-300">
            <Target size={64} />
          </div>
          <p className="text-text-secondary font-medium mb-1">Average Fit Score</p>
          <h3 className="text-3xl font-heading font-bold text-text-primary">{avgScore}%</h3>
          <p className="text-xs text-text-muted mt-2">AI calculated match rate</p>
        </motion.div>

        <motion.div variants={itemVariants} className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 duration-300">
            <Send size={64} />
          </div>
          <p className="text-text-secondary font-medium mb-1">Applications Sent</p>
          <h3 className="text-3xl font-heading font-bold text-text-primary">{totalApplied}</h3>
          <p className="text-xs text-text-muted mt-2">Successfully submitted</p>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
              <Activity size={20} className="text-accent-tertiary" />
              Recent Activity
            </h2>
            <Link href={ROUTES.HISTORY} className="text-sm text-accent-primary hover:underline">
              View All
            </Link>
          </div>
          
          <div className="card p-0 overflow-hidden">
            {history.length > 0 ? (
              <div className="divide-y divide-glass">
                {history.slice(0, 5).map((item) => (
                  <div key={item.id} className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text-primary truncate">{item.jobTitle}</p>
                      <p className="text-sm text-text-secondary truncate">{item.company}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-text-muted">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-text-muted">
                <p>No recent activity found.</p>
                <Link href={ROUTES.TAILOR} className="text-accent-primary hover:underline text-sm mt-2 inline-block">
                  Tailor your first resume
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Panel */}
          <div className="card">
            <h3 className="font-medium mb-4 border-b border-glass pb-2">System Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Master Resume</span>
                {masterResume ? (
                  <span className="text-success flex items-center gap-1"><CheckCircle2 size={14} /> Uploaded</span>
                ) : (
                  <span className="text-warning">Missing</span>
                )}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Application Queue</span>
                <span className="text-text-primary font-medium">{applicationQueue.length} jobs</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Auto-Apply Worker</span>
                <span className="text-success flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span> Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckCircle2(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
