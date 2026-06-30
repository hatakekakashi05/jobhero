'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Send, AlertCircle, FileText, Check } from 'lucide-react';
import useStore from '@/store/useStore';
import TailoredPreview from './TailoredPreview';
import FitScoreCard from './FitScoreCard';

export default function ApplyConfirmModal({ job, onClose, onConfirm }) {
  const { tailoredResume } = useStore();
  const [step, setStep] = useState(1); // 1: Review Fit, 2: Review Resume, 3: Confirm
  const [isConfirming, setIsConfirming] = useState(false);

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleConfirm = async () => {
    setIsConfirming(true);
    await onConfirm();
    setIsConfirming(false);
  };

  return (
    <div className="modal-overlay">
      <motion.div 
        className="modal max-w-4xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="modal-header">
          <div>
            <h2 className="text-xl font-heading font-bold">Applying to {job.companyName}</h2>
            <p className="text-sm text-text-secondary">{job.title}</p>
          </div>
          <button onClick={onClose} className="p-2 text-text-muted hover:text-danger rounded-md hover:bg-danger/10 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body p-0">
          {/* Progress Steps */}
          <div className="flex border-b border-glass bg-bg-tertiary">
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={`flex-1 text-center py-3 text-sm font-medium border-b-2 transition-colors ${
                  step === s ? 'border-accent-primary text-accent-primary bg-accent-primary/5' : 
                  step > s ? 'border-success text-success bg-success/5' : 'border-transparent text-text-muted'
                }`}
              >
                {s === 1 ? '1. Match Analysis' : s === 2 ? '2. Review Tailored Resume' : '3. Final Confirmation'}
              </div>
            ))}
          </div>

          <div className="p-6 h-[600px] overflow-y-auto">
            {step === 1 && (
              <div className="space-y-6">
                <FitScoreCard />
                
                <div className="bg-warning/10 border border-warning/20 p-4 rounded-lg flex gap-3 text-sm text-text-primary">
                  <AlertCircle size={20} className="text-warning shrink-0" />
                  <div>
                    <p className="font-medium mb-1">Verify Automation Action</p>
                    <p className="text-text-secondary">JobHero will navigate Naukri.com to submit this application on your behalf. Make sure your Naukri profile is up to date.</p>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="h-full">
                <TailoredPreview />
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-6 max-w-md mx-auto">
                <div className="w-20 h-20 bg-success/20 text-success rounded-full flex items-center justify-center">
                  <Check size={40} />
                </div>
                <div>
                  <h3 className="text-xl font-heading font-bold mb-2">Ready to Submit</h3>
                  <p className="text-text-secondary text-sm">
                    Your tailored resume looks great. Click confirm to add this job to the application queue. JobHero will handle the submission process in the background.
                  </p>
                </div>
                
                <div className="w-full bg-bg-tertiary border border-glass rounded-lg p-4 text-left space-y-3 mt-4">
                  <h4 className="font-medium text-sm border-b border-glass pb-2">Application Summary</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Target Job:</span>
                    <span className="text-text-primary font-medium">{job.title}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Company:</span>
                    <span className="text-text-primary">{job.companyName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Resume to use:</span>
                    <span className="text-text-primary flex items-center gap-1"><FileText size={14}/> Tailored Version</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          {step > 1 && (
            <button onClick={handlePrev} className="btn btn-ghost mr-auto">
              Back
            </button>
          )}
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          
          {step < 3 ? (
            <button onClick={handleNext} className="btn btn-primary">
              Next Step
            </button>
          ) : (
            <button 
              onClick={handleConfirm} 
              disabled={isConfirming}
              className="btn btn-primary bg-success hover:bg-success hover:shadow-[0_4px_15px_rgba(16,185,129,0.4)]"
            >
              {isConfirming ? (
                <><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> Queueing...</>
              ) : (
                <><Send size={16} /> Confirm Apply</>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
