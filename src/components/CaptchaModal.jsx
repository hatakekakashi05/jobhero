'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CaptchaModal({ imageBase64, onSubmit, onCancel }) {
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds to solve

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onCancel(); // Auto-cancel if timeout
          toast.error('CAPTCHA timeout. Please try again.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onCancel]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    onSubmit(answer.trim());
  };

  return (
    <div className="modal-overlay">
      <motion.div className="modal max-w-sm">
        <div className="modal-header bg-warning/10 border-warning/20">
          <h2 className="text-lg font-heading font-semibold text-warning flex items-center gap-2">
            <ShieldAlert size={20} />
            Security Check
          </h2>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body space-y-4">
            <p className="text-sm text-text-secondary text-center">
              Naukri requires a CAPTCHA verification to proceed. You have <span className="text-warning font-bold">{timeLeft}s</span>.
            </p>
            
            <div className="bg-white p-2 rounded-lg flex items-center justify-center min-h-[100px]">
              {imageBase64 ? (
                <img src={`data:image/jpeg;base64,${imageBase64}`} alt="CAPTCHA" className="max-w-full h-auto rounded" />
              ) : (
                <div className="flex items-center gap-2 text-gray-500">
                  <RefreshCw className="animate-spin" size={20} />
                  <span>Loading CAPTCHA...</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <input
                type="text"
                autoFocus
                className="input text-center text-lg font-bold tracking-widest uppercase"
                placeholder="Enter text from image"
                value={answer}
                onChange={(e) => setAnswer(e.target.value.toUpperCase())}
                required
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="button" onClick={onCancel} className="btn btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" disabled={!answer.trim()} className="btn btn-primary text-sm">
              Submit
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
