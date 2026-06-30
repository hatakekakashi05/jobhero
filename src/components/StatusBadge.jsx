'use client';

import React from 'react';

export default function StatusBadge({ status }) {
  const getBadgeClass = (s) => {
    switch (s?.toLowerCase()) {
      case 'success':
      case 'applied':
        return 'badge-success';
      case 'failed':
      case 'error':
        return 'badge-danger';
      case 'pending':
      case 'tailoring':
      case 'analyzing':
      case 'applying':
        return 'badge-warning';
      case 'queued':
        return 'badge-info';
      default:
        return 'badge-default';
    }
  };

  return (
    <span className={`badge ${getBadgeClass(status)}`}>
      {status || 'Unknown'}
    </span>
  );
}
