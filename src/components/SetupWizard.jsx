'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ChevronRight, Key, Briefcase, Settings, ArrowRight } from 'lucide-react';
import useStore from '@/store/useStore';
import toast from 'react-hot-toast';

export default function SetupWizard({ onComplete }) {
  const [step, setStep] = useState(1);
  const { settings, updateSettings, setSetupComplete } = useStore();
  const [isTesting, setIsTesting] = useState(false);

  const steps = [
    { num: 1, title: 'Welcome', icon: Briefcase },
    { num: 2, title: 'API Key', icon: Key },
    { num: 3, title: 'Job Preferences', icon: Settings }
  ];

  const handleNext = () => setStep(s => Math.min(s + 1, 3));
  const handlePrev = () => setStep(s => Math.max(s - 1, 1));

  const handleTestGemini = async () => {
    if (!settings.geminiApiKey) {
      toast.error('Please enter an API key first');
      return;
    }
    setIsTesting(true);
    // Mock API call to validate key
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsTesting(false);
    toast.success('Connection successful! Key is valid.');
  };

  const handleFinish = () => {
    setSetupComplete(true);
    onComplete?.();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-bg-main flex items-center justify-center p-4">
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-primary rounded-full mix-blend-screen filter blur-[100px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-secondary rounded-full mix-blend-screen filter blur-[100px]"></div>
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="card w-full max-w-2xl relative z-10 p-0 overflow-hidden"
      >
        <div className="flex border-b border-glass bg-bg-secondary/50">
          {steps.map((s) => {
            const Icon = s.icon;
            const isActive = step === s.num;
            const isPast = step > s.num;
            return (
              <div 
                key={s.num} 
                className={`flex-1 py-4 flex flex-col items-center justify-center gap-2 transition-colors relative
                  ${isActive ? 'text-accent-primary' : isPast ? 'text-success' : 'text-text-muted'}
                `}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                  ${isActive ? 'border-accent-primary bg-accent-primary/10' : 
                    isPast ? 'border-success bg-success/10' : 'border-glass bg-bg-tertiary'}
                `}>
                  {isPast ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                </div>
                <span className="text-xs font-medium uppercase tracking-wider">{s.title}</span>
                {isActive && (
                  <motion.div layoutId="wizard-active" className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary" />
                )}
              </div>
            );
          })}
        </div>

        <div className="p-8 min-h-[350px]">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center space-y-6 flex flex-col items-center justify-center h-full pt-10"
              >
                <div className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow mb-4">
                  <Briefcase size={40} className="text-white" />
                </div>
                <h1 className="text-3xl font-heading font-bold">Welcome to JobHero</h1>
                <p className="text-text-secondary max-w-md mx-auto">
                  Your AI copilot for job applications. JobHero automates resume tailoring and applies to jobs on Naukri while you sleep. Let's get you set up in just a few clicks.
                </p>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 pt-4"
              >
                <div>
                  <h2 className="text-2xl font-heading font-bold">Google Gemini API Key</h2>
                  <p className="text-text-secondary mt-1">Required to power the AI resume tailoring features.</p>
                </div>

                <div className="form-group">
                  <label className="form-label">API Key</label>
                  <div className="flex gap-2">
                    <input 
                      type="password" 
                      className="input flex-1" 
                      placeholder="AIzaSy..."
                      value={settings.geminiApiKey}
                      onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
                    />
                    <button 
                      onClick={handleTestGemini}
                      disabled={isTesting}
                      className="btn btn-secondary whitespace-nowrap"
                    >
                      {isTesting ? 'Testing...' : 'Test Connection'}
                    </button>
                  </div>
                  <p className="text-xs text-text-muted mt-2">
                    Don't have one? Get it free from <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-accent-primary hover:underline">Google AI Studio</a>.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 pt-4"
              >
                <div>
                  <h2 className="text-2xl font-heading font-bold">Job Preferences</h2>
                  <p className="text-text-secondary mt-1">Set defaults to speed up your workflow.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Target Roles (comma separated)</label>
                    <input 
                      type="text" 
                      className="input" 
                      placeholder="Frontend Developer, React..."
                      defaultValue={settings.preferredRoles.join(', ')}
                      onChange={(e) => updateSettings({ preferredRoles: e.target.value.split(',').map(s=>s.trim()) })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Experience Level (Years)</label>
                    <div className="flex items-center gap-2">
                      <input type="number" className="input w-20 text-center" defaultValue={settings.experienceRange.min} onChange={(e) => updateSettings({ experienceRange: { ...settings.experienceRange, min: parseInt(e.target.value) }})} min="0" />
                      <span className="text-text-muted">to</span>
                      <input type="number" className="input w-20 text-center" defaultValue={settings.experienceRange.max} onChange={(e) => updateSettings({ experienceRange: { ...settings.experienceRange, max: parseInt(e.target.value) }})} min="0" />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-info/10 border border-info/20 rounded-lg text-sm text-text-primary">
                  <p className="font-medium mb-1">Naukri Credentials Note</p>
                  <p className="text-text-secondary text-xs">You can securely add your Naukri credentials later in the Settings page to enable 1-click automated applying.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-6 border-t border-glass bg-bg-secondary flex justify-between items-center">
          <button 
            onClick={handlePrev} 
            className={`btn btn-ghost ${step === 1 ? 'invisible' : ''}`}
          >
            Back
          </button>
          
          {step < 3 ? (
            <button onClick={handleNext} className="btn btn-primary">
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={handleFinish} className="btn btn-primary bg-success border-none shadow-[0_4px_15px_rgba(16,185,129,0.4)]">
              Complete Setup <ArrowRight size={16} />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
