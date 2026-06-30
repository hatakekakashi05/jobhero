'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { History as HistoryIcon, Download, RefreshCw, Trash2, Calendar, FileText } from 'lucide-react';
import useStore from '@/store/useStore';
import StatusBadge from '@/components/StatusBadge';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const { history, clearHistory } = useStore();
  const [isExporting, setIsExporting] = useState(false);

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear your entire application history? This cannot be undone.')) {
      clearHistory();
      toast.success('History cleared successfully');
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setTimeout(() => {
      // Mock CSV generation
      const headers = ['Date', 'Job Title', 'Company', 'Fit Score', 'Status'];
      const csvContent = [
        headers.join(','),
        ...history.map(row => [
          new Date(row.timestamp).toLocaleDateString(),
          `"${row.jobTitle}"`,
          `"${row.company}"`,
          row.score || '',
          row.status
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `jobhero_history_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setIsExporting(false);
      toast.success('Exported to CSV');
    }, 1000);
  };

  // Stats
  const todayCount = history.filter(h => {
    const today = new Date();
    const itemDate = new Date(h.timestamp);
    return itemDate.toDateString() === today.toDateString();
  }).length;

  const appliedCount = history.filter(h => h.status === 'applied' || h.status === 'success').length;

  return (
    <div className="container py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold mb-2">Application History</h1>
          <p className="text-text-secondary">Track all your tailored resumes and job applications.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            disabled={history.length === 0 || isExporting}
            className="btn btn-secondary"
          >
            <Download size={16} />
            Export CSV
          </button>
          <button 
            onClick={handleClear}
            disabled={history.length === 0}
            className="btn btn-danger text-sm"
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card p-4 flex items-center gap-4">
          <div className="p-3 bg-accent-primary/10 text-accent-primary rounded-lg">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-text-secondary text-sm">Applied Today</p>
            <p className="text-2xl font-heading font-bold text-text-primary">{todayCount}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="p-3 bg-success/10 text-success rounded-lg">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-text-secondary text-sm">Total Applied</p>
            <p className="text-2xl font-heading font-bold text-text-primary">{appliedCount}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="p-3 bg-info/10 text-info rounded-lg">
            <HistoryIcon size={24} />
          </div>
          <div>
            <p className="text-text-secondary text-sm">Total Sessions</p>
            <p className="text-2xl font-heading font-bold text-text-primary">{history.length}</p>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="card p-0 overflow-hidden">
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-tertiary border-b border-glass">
                  <th className="p-4 font-medium text-sm text-text-secondary">Date</th>
                  <th className="p-4 font-medium text-sm text-text-secondary">Role & Company</th>
                  <th className="p-4 font-medium text-sm text-text-secondary">Fit Score</th>
                  <th className="p-4 font-medium text-sm text-text-secondary">Status</th>
                  <th className="p-4 font-medium text-sm text-text-secondary text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 text-sm text-text-muted whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleString(undefined, {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-text-primary line-clamp-1">{item.jobTitle}</p>
                      <p className="text-xs text-text-secondary line-clamp-1">{item.company}</p>
                    </td>
                    <td className="p-4">
                      {item.score ? (
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full bg-accent-primary"
                              style={{ width: `${item.score}%` }}
                            />
                          </div>
                          <span className="text-xs text-text-secondary">{item.score}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-text-muted">N/A</span>
                      )}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="p-4 text-right">
                      <button className="text-text-muted hover:text-text-primary p-2 transition-colors" title="View details">
                        <FileText size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-text-muted">
            <HistoryIcon size={48} className="mx-auto mb-4 opacity-20" />
            <h3 className="text-lg font-medium text-text-primary mb-1">No history yet</h3>
            <p className="text-sm">Your tailored resumes and applications will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
