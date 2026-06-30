'use client';

import React, { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, Filter, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import JobCard from '@/components/JobCard';
import ApplyConfirmModal from '@/components/ApplyConfirmModal';
import useStore from '@/store/useStore';
import toast from 'react-hot-toast';

export default function JobsPage() {
  const { naukriJobs, setNaukriJobs, isSearching, setIsSearching, naukriAuth, addToQueue, settings } = useStore();
  const [searchParams, setSearchParams] = useState({
    keyword: settings.preferredRoles[0] || '',
    location: '',
    experience: ''
  });
  
  const [selectedJob, setSelectedJob] = useState(null);

  // Initial load
  useEffect(() => {
    if (naukriJobs.length === 0) {
      handleSearch();
    }
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setIsSearching(true);
    
    try {
      // Mock API call to search jobs
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockJobs = Array.from({ length: 12 }).map((_, i) => ({
        id: `job-${Date.now()}-${i}`,
        title: ['Frontend Engineer', 'Senior React Developer', 'Full Stack Developer', 'UI Engineer'][Math.floor(Math.random() * 4)],
        companyName: ['TechCorp', 'Innovate Solutions', 'Global Systems', 'StartupInc'][Math.floor(Math.random() * 4)],
        location: ['Bangalore', 'Remote', 'Pune', 'Hyderabad'][Math.floor(Math.random() * 4)],
        experience: `${Math.floor(Math.random() * 3)}-${Math.floor(Math.random() * 5 + 3)} Yrs`,
        salary: ['10-15 Lacs PA', 'Not disclosed', '15-25 Lacs PA'][Math.floor(Math.random() * 3)],
        skills: ['React', 'JavaScript', 'HTML/CSS', 'TypeScript', 'Next.js', 'Redux'].sort(() => 0.5 - Math.random()).slice(0, 4),
        description: 'We are looking for an experienced developer to join our core team. You will be responsible for building high-performance web applications using modern technologies.',
        postedDate: `${Math.floor(Math.random() * 5 + 1)} days ago`,
        isEasyApply: Math.random() > 0.5,
        url: '#'
      }));
      
      setNaukriJobs(mockJobs);
    } catch (error) {
      toast.error('Failed to fetch jobs');
    } finally {
      setIsSearching(false);
    }
  };

  const handleApplyClick = (job) => {
    setSelectedJob(job);
  };

  const confirmApply = async () => {
    addToQueue(selectedJob);
    toast.success(`Added ${selectedJob.title} to application queue`);
    setSelectedJob(null);
  };

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-2">Job Search</h1>
        <p className="text-text-secondary">Browse jobs from Naukri and apply instantly with tailored resumes.</p>
      </div>

      {!naukriAuth.isLoggedIn && (
        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 mb-8 flex items-start gap-3">
          <AlertTriangle className="text-warning shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-medium text-warning mb-1">Naukri Account Not Connected</h4>
            <p className="text-sm text-text-secondary">
              You are viewing jobs, but you won't be able to auto-apply until you connect your Naukri account in Settings.
            </p>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="card p-4 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input 
              type="text" 
              placeholder="Job title, keywords, or company" 
              className="input pl-10 h-12"
              value={searchParams.keyword}
              onChange={(e) => setSearchParams({...searchParams, keyword: e.target.value})}
            />
          </div>
          <div className="md:w-1/4 relative">
            <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input 
              type="text" 
              placeholder="Location" 
              className="input pl-10 h-12"
              value={searchParams.location}
              onChange={(e) => setSearchParams({...searchParams, location: e.target.value})}
            />
          </div>
          <div className="md:w-1/5 relative">
            <Briefcase size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input 
              type="text" 
              placeholder="Experience (Yrs)" 
              className="input pl-10 h-12"
              value={searchParams.experience}
              onChange={(e) => setSearchParams({...searchParams, experience: e.target.value})}
            />
          </div>
          <button type="submit" disabled={isSearching} className="btn btn-primary h-12 px-8">
            {isSearching ? <span className="animate-pulse">Searching...</span> : 'Search'}
          </button>
        </form>
      </div>

      {/* Results */}
      {isSearching ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-64 skeleton"></div>
          ))}
        </div>
      ) : naukriJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {naukriJobs.map((job) => (
            <JobCard key={job.id} job={job} onApply={handleApplyClick} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-text-muted">
          <Search size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg">No jobs found matching your criteria.</p>
        </div>
      )}

      {selectedJob && (
        <ApplyConfirmModal 
          job={selectedJob} 
          onClose={() => setSelectedJob(null)} 
          onConfirm={confirmApply}
        />
      )}
    </div>
  );
}
