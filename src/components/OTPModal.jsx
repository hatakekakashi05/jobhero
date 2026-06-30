'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OTPModal({ onSubmit, onCancel, resendOtp }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes
  const inputRefs = useRef([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (index, e) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    // Allow pasting full OTP
    if (value.length > 1) {
      const pasted = value.slice(0, 6).split('');
      for (let i = 0; i < pasted.length; i++) {
        if (index + i < 6) newOtp[index + i] = pasted[i];
      }
      setOtp(newOtp);
      // Focus last filled input
      const nextIndex = Math.min(index + pasted.length, 5);
      inputRefs.current[nextIndex].focus();
    } else {
      newOtp[index] = value;
      setOtp(newOtp);
      // Auto advance
      if (value !== '' && index < 5) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleSubmit = () => {
    const otpValue = otp.join('');
    if (otpValue.length === 6) {
      onSubmit(otpValue);
    } else {
      toast.error('Please enter complete OTP');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="modal-overlay">
      <motion.div className="modal max-w-sm text-center">
        <div className="p-8">
          <div className="w-16 h-16 bg-info/20 text-info rounded-full flex items-center justify-center mx-auto mb-4">
            <Smartphone size={32} />
          </div>
          <h2 className="text-xl font-heading font-bold mb-2">Enter OTP</h2>
          <p className="text-sm text-text-secondary mb-8">
            Naukri has sent an OTP to your registered email/mobile. Please enter it below.
          </p>

          <div className="flex justify-center gap-2 mb-6">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={6} // allow paste
                className="w-12 h-14 bg-bg-tertiary border border-glass rounded-lg text-center text-xl font-bold text-text-primary focus:border-accent-primary focus:ring-1 focus:ring-accent-primary outline-none transition-all"
                value={digit}
                onChange={(e) => handleChange(index, e)}
                onKeyDown={(e) => handleKeyDown(index, e)}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1 text-text-muted">
              <Clock size={14} /> {formatTime(timeLeft)}
            </span>
            <button
              onClick={() => {
                setTimeLeft(120);
                resendOtp();
                toast.success('OTP Resent');
              }}
              disabled={timeLeft > 0}
              className={`font-medium ${timeLeft > 0 ? 'text-text-muted cursor-not-allowed' : 'text-accent-primary hover:underline'}`}
            >
              Resend OTP
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onCancel} className="btn btn-ghost w-full">
            Cancel
          </button>
          <button 
            onClick={handleSubmit} 
            disabled={otp.join('').length !== 6}
            className="btn btn-primary w-full"
          >
            Verify & Continue
          </button>
        </div>
      </motion.div>
    </div>
  );
}
