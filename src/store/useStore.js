import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      // Resume State
      masterResume: null,
      parsedSections: null,
      setMasterResume: (fileData) => set({ masterResume: fileData }),
      setParsedSections: (sections) => set({ parsedSections: sections }),

      // Job Description State
      currentJD: '',
      parsedJD: null,
      setCurrentJD: (jd) => set({ currentJD: jd }),
      setParsedJD: (parsed) => set({ parsedJD: parsed }),

      // Analysis & Tailoring State
      analysis: null,
      isAnalyzing: false,
      tailoredResume: null,
      coverLetter: null,
      isTailoring: false,
      setAnalysis: (analysis) => set({ analysis }),
      setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
      setTailoredResume: (resume) => set({ tailoredResume: resume }),
      setCoverLetter: (letter) => set({ coverLetter: letter }),
      setIsTailoring: (isTailoring) => set({ isTailoring }),
      
      resetTailoringState: () => set({
        analysis: null,
        tailoredResume: null,
        coverLetter: null,
        currentJD: '',
        parsedJD: null
      }),

      // Naukri Authentication State
      naukriAuth: {
        isLoggedIn: false,
        sessionValid: false,
        lastLogin: null,
      },
      setNaukriAuth: (authStatus) => set((state) => ({
        naukriAuth: { ...state.naukriAuth, ...authStatus }
      })),

      // Naukri Jobs & Automation State
      naukriJobs: [],
      applicationQueue: [],
      isSearching: false,
      isApplying: false,
      setNaukriJobs: (jobs) => set({ naukriJobs: jobs }),
      setApplicationQueue: (queue) => set({ applicationQueue: queue }),
      setIsSearching: (isSearching) => set({ isSearching }),
      setIsApplying: (isApplying) => set({ isApplying }),
      
      addToQueue: (job) => set((state) => ({
        applicationQueue: [...state.applicationQueue, job]
      })),
      removeFromQueue: (jobId) => set((state) => ({
        applicationQueue: state.applicationQueue.filter(j => j.id !== jobId)
      })),

      // Application History
      history: [],
      addToHistory: (record) => set((state) => ({
        history: [{ ...record, id: Date.now().toString(), timestamp: new Date().toISOString() }, ...state.history]
      })),
      clearHistory: () => set({ history: [] }),

      // Settings
      settings: {
        geminiApiKey: '',
        naukriCredentials: { email: '', encryptedPassword: '' }, // Should be handled securely
        dailyApplyLimit: 15,
        autoAnswerScreening: true,
        delayMin: 2000,
        delayMax: 8000,
        preferredRoles: ['Software Engineer', 'Frontend Developer'],
        preferredLocations: [],
        experienceRange: { min: 0, max: 10 }
      },
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),
      
      // Setup Complete Flag
      isSetupComplete: false,
      setSetupComplete: (status) => set({ isSetupComplete: status })
    }),
    {
      name: 'jobhero-storage', // name of item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // (optional) by default the 'localStorage' is used
      partialize: (state) => ({
        // Only persist these fields
        history: state.history,
        settings: {
          ...state.settings,
          naukriCredentials: { email: state.settings.naukriCredentials.email, encryptedPassword: '' } // Don't persist password in plain localStorage
        },
        masterResume: state.masterResume,
        parsedSections: state.parsedSections,
        isSetupComplete: state.isSetupComplete,
      }),
    }
  )
);

export default useStore;
