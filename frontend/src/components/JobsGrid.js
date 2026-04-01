import React from 'react';
import JobCard from './JobCard';
import { Briefcase } from 'lucide-react';

const JobsGrid = ({ jobs, onApply, onSave }) => {
  if (!jobs || jobs.length === 0) {
    return (
      <div className="no-jobs-placeholder">
        <div className="placeholder-icon">
          <Briefcase size={48} />
        </div>
        <h3>No jobs found</h3>
        <p>Try adjusting your filters or search terms to find more opportunities.</p>
      </div>
    );
  }

  return (
    <div className="jobs-grid">
      {jobs.map(job => (
        <JobCard
          key={job._id}
          job={job}
          onApply={onApply}
          onSave={onSave}
        />
      ))}
    </div>
  );
};

export default JobsGrid;