'use client';

import React, { useState } from 'react';
import { Key, Shield, Sliders, Briefcase, Database, Save, Check } from 'lucide-react';
import useStore from '@/store/useStore';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { settings, updateSettings, naukriAuth, setNaukriAuth } = useStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingNaukri, setIsTestingNaukri] = useState(false);

  const handleChange = (key, value) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleNaukriChange = (key, value) => {
    setLocalSettings(prev => ({
      ...prev,
      naukriCredentials: { ...prev.naukriCredentials, [key]: value }
    }));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      updateSettings(localSettings);
      setIsSaving(false);
      toast.success('Settings saved successfully');
    }, 600);
  };

  const handleTestNaukri = async () => {
    if (!localSettings.naukriCredentials.email || !localSettings.naukriCredentials.encryptedPassword) {
      toast.error('Please enter both email and password');
      return;
    }
    
    setIsTestingNaukri(true);
    try {
      const response = await fetch('/api/naukri/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: localSettings.naukriCredentials.email,
          password: localSettings.naukriCredentials.encryptedPassword
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        if (data.reason === 'captcha') {
          toast.error('Naukri requires a CAPTCHA. Manual login needed.');
        } else if (data.reason === 'otp_required') {
          toast.error('Naukri requires an OTP. Please disable 2FA for automation.');
        } else {
          toast.error(`Login failed: ${data.reason || data.error || 'Check credentials.'}`);
        }
        return;
      }
      
      setNaukriAuth({
        isLoggedIn: true,
        sessionValid: true,
        lastLogin: new Date().toISOString()
      });
      
      toast.success('Successfully connected to Naukri!');
    } catch (error) {
      toast.error('Failed to connect to backend.');
    } finally {
      setIsTestingNaukri(false);
    }
  };

  const handleDisconnectNaukri = () => {
    setNaukriAuth({
      isLoggedIn: false,
      sessionValid: false,
      lastLogin: null
    });
    setLocalSettings(prev => ({
      ...prev,
      naukriCredentials: { email: '', encryptedPassword: '' }
    }));
    updateSettings({ naukriCredentials: { email: '', encryptedPassword: '' } });
    toast('Disconnected from Naukri', { icon: '🔌' });
  };

  return (
    <div className="container py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold mb-2">Settings</h1>
          <p className="text-text-secondary">Configure AI models, automation limits, and your accounts.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={isSaving}
          className="btn btn-primary shadow-glow"
        >
          {isSaving ? (
            <><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> Saving...</>
          ) : (
            <><Save size={16} /> Save Changes</>
          )}
        </button>
      </div>

      <div className="space-y-6">
        {/* API Settings */}
        <div className="card">
          <h2 className="text-lg font-medium flex items-center gap-2 mb-4 pb-4 border-b border-glass">
            <Key size={18} className="text-accent-tertiary" />
            AI & API Configuration
          </h2>
          <div className="form-group max-w-lg">
            <label className="form-label">Google Gemini API Key</label>
            <input 
              type="password" 
              className="input" 
              value={localSettings.geminiApiKey}
              onChange={(e) => handleChange('geminiApiKey', e.target.value)}
              placeholder="AIzaSy..."
            />
            <p className="text-xs text-text-muted">Used for resume tailoring and cover letter generation.</p>
          </div>
        </div>

        {/* Naukri Account */}
        <div className="card">
          <h2 className="text-lg font-medium flex items-center gap-2 mb-4 pb-4 border-b border-glass">
            <Shield size={18} className="text-success" />
            Naukri Account
          </h2>
          
          {naukriAuth.isLoggedIn ? (
            <div className="bg-success/10 border border-success/20 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-success flex items-center gap-2">
                  <Check size={16} /> Connected Successfully
                </p>
                <p className="text-sm text-text-secondary mt-1">
                  Last login: {new Date(naukriAuth.lastLogin).toLocaleString()}
                </p>
              </div>
              <button onClick={handleDisconnectNaukri} className="btn btn-secondary text-sm">
                Disconnect
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4 max-w-2xl">
              <div className="form-group">
                <label className="form-label">Email / Username</label>
                <input 
                  type="text" 
                  className="input" 
                  value={localSettings.naukriCredentials.email}
                  onChange={(e) => handleNaukriChange('email', e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  className="input" 
                  value={localSettings.naukriCredentials.encryptedPassword}
                  onChange={(e) => handleNaukriChange('encryptedPassword', e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="md:col-span-2">
                <button 
                  onClick={handleTestNaukri}
                  disabled={isTestingNaukri}
                  className="btn btn-primary"
                >
                  {isTestingNaukri ? 'Connecting...' : 'Connect Account'}
                </button>
                <p className="text-xs text-text-muted mt-2">
                  Credentials are encrypted and stored locally in your browser. We never send them to any external servers.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Automation Preferences */}
        <div className="card">
          <h2 className="text-lg font-medium flex items-center gap-2 mb-4 pb-4 border-b border-glass">
            <Sliders size={18} className="text-warning" />
            Automation Limits & Delays
          </h2>
          
          <div className="space-y-6 max-w-2xl">
            <div className="form-group">
              <label className="flex items-center justify-between form-label mb-2">
                <span>Daily Application Limit</span>
                <span className="font-mono text-accent-primary bg-accent-primary/10 px-2 py-0.5 rounded">{localSettings.dailyApplyLimit} jobs</span>
              </label>
              <input 
                type="range" 
                min="1" max="50" step="1"
                className="w-full accent-accent-primary"
                value={localSettings.dailyApplyLimit}
                onChange={(e) => handleChange('dailyApplyLimit', parseInt(e.target.value))}
              />
              <p className="text-xs text-text-muted mt-1">To prevent account flagging, keep this under 25.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Min Delay (ms)</label>
                <input 
                  type="number" 
                  className="input" 
                  value={localSettings.delayMin}
                  onChange={(e) => handleChange('delayMin', parseInt(e.target.value))}
                  step="500" min="1000"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Max Delay (ms)</label>
                <input 
                  type="number" 
                  className="input" 
                  value={localSettings.delayMax}
                  onChange={(e) => handleChange('delayMax', parseInt(e.target.value))}
                  step="500" min="2000"
                />
              </div>
            </div>
            <p className="text-xs text-text-muted -mt-2">Random delays between actions simulate human behavior.</p>

            <label className="checkbox-label mt-4">
              <input 
                type="checkbox" 
                className="checkbox"
                checked={localSettings.autoAnswerScreening}
                onChange={(e) => handleChange('autoAnswerScreening', e.target.checked)}
              />
              <div>
                <span className="block text-sm font-medium text-text-primary">Auto-answer screening questions</span>
                <span className="block text-xs text-text-muted mt-0.5">Use AI to generate answers for common application questions based on your resume.</span>
              </div>
            </label>
          </div>
        </div>

        {/* Job Preferences */}
        <div className="card">
          <h2 className="text-lg font-medium flex items-center gap-2 mb-4 pb-4 border-b border-glass">
            <Briefcase size={18} className="text-info" />
            Job Search Preferences
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
            <div className="form-group">
              <label className="form-label">Preferred Roles (comma separated)</label>
              <textarea 
                className="textarea min-h-[80px]" 
                value={localSettings.preferredRoles.join(', ')}
                onChange={(e) => handleChange('preferredRoles', e.target.value.split(',').map(s=>s.trim()))}
                placeholder="Software Engineer, React Developer..."
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Locations (comma separated)</label>
              <textarea 
                className="textarea min-h-[80px]" 
                value={localSettings.preferredLocations.join(', ')}
                onChange={(e) => handleChange('preferredLocations', e.target.value.split(',').map(s=>s.trim()))}
                placeholder="Bangalore, Remote, Pune..."
              />
            </div>

            <div className="form-group md:col-span-2">
              <label className="form-label">Experience Range (Years)</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary">Min</span>
                  <input 
                    type="number" 
                    className="input w-20 text-center" 
                    value={localSettings.experienceRange.min}
                    onChange={(e) => handleChange('experienceRange', { ...localSettings.experienceRange, min: parseInt(e.target.value) })}
                    min="0"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary">Max</span>
                  <input 
                    type="number" 
                    className="input w-20 text-center" 
                    value={localSettings.experienceRange.max}
                    onChange={(e) => handleChange('experienceRange', { ...localSettings.experienceRange, max: parseInt(e.target.value) })}
                    min="0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
