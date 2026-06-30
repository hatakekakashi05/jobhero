'use client';

import { useEffect } from 'react';
import useStore from '@/store/useStore';
import toast from 'react-hot-toast';

export default function AutoApplyWorker() {
  const { 
    applicationQueue, 
    isApplying, 
    setIsApplying, 
    removeFromQueue, 
    addToHistory, 
    naukriAuth,
    masterResume,
    tailoredResume 
  } = useStore();

  useEffect(() => {
    if (isApplying || applicationQueue.length === 0 || !naukriAuth.isLoggedIn) {
      return;
    }

    const processNextJob = async () => {
      const job = applicationQueue[0];
      setIsApplying(true);
      
      const loadingId = toast.loading(`Auto-applying to ${job.companyName}...`);
      
      try {
        const resumeText = job.tailoredResumeText || tailoredResume?.content || masterResume?.name || 'Standard resume content';
        
        const response = await fetch('/api/naukri/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobUrl: job.url,
            tailoredResumeText: resumeText,
            screeningAnswers: {}
          })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          toast.success(`Successfully applied to ${job.companyName}!`, { id: loadingId });
          addToHistory({
            jobTitle: job.title,
            company: job.companyName,
            status: 'applied',
            score: job.score || 85
          });
        } else {
          throw new Error(data.error || 'Application failed');
        }
      } catch (error) {
        toast.error(`Failed to apply to ${job.companyName}: ${error.message}`, { id: loadingId });
        addToHistory({
          jobTitle: job.title,
          company: job.companyName,
          status: 'failed',
          error: error.message
        });
      } finally {
        removeFromQueue(job.id);
        setIsApplying(false);
      }
    };

    processNextJob();
  }, [applicationQueue, isApplying, naukriAuth.isLoggedIn, setIsApplying, removeFromQueue, addToHistory, masterResume, tailoredResume]);

  return null;
}
