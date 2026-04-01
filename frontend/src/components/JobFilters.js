import React from 'react';
import { Search, Filter } from 'lucide-react';

const JobFilters = ({ 
  filters, 
  onFilterChange, 
  onSkillToggle, 
  onClearFilters,
  searchTerm,
  onSearchChange,
  categories = [],
  skillTags = []
}) => {
  return (
    <aside className="filters-sidebar">
      <div className="filters-header">
        <Filter size={20} />
        <h3>Filters</h3>
        <button className="clear-filters" onClick={onClearFilters}>
          Clear All
        </button>
      </div>

      <div className="filter-group">
        <label>Search Jobs</label>
        <div className="search-input-wrapper">
          <Search size={18} />
          <input
            type="text"
            placeholder="Job title, description, or skills..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-group">
        <label>Category</label>
        <select
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value)}
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Budget Range</label>
        <select
          value={filters.budgetRange}
          onChange={(e) => onFilterChange('budgetRange', e.target.value)}
        >
          <option value="All Budgets">All Budgets</option>
          <option value="Under $100">Under $100</option>
          <option value="$100 - $500">$100 - $500</option>
          <option value="$500 - $1000">$500 - $1000</option>
          <option value="$1000 - $5000">$1000 - $5000</option>
          <option value="Over $5000">Over $5000</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Location</label>
        <input
          type="text"
          placeholder="City, state, or remote"
          value={filters.location}
          onChange={(e) => onFilterChange('location', e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label>Required Skills</label>
        <div className="skills-filter">
          {skillTags.map(skill => (
            <button
              key={skill}
              className={`skill-filter-tag ${filters.skills.includes(skill) ? 'selected' : ''}`}
              onClick={() => onSkillToggle(skill)}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      {(filters.skills.length > 0 || filters.category || filters.budgetRange || filters.location) && (
        <div className="active-filters">
          <h4>Active Filters</h4>
          <div className="active-filters-list">
            {filters.category && (
              <span className="active-filter">
                Category: {filters.category}
                <button onClick={() => onFilterChange('category', '')}>×</button>
              </span>
            )}
            {filters.budgetRange && (
              <span className="active-filter">
                Budget: {filters.budgetRange}
                <button onClick={() => onFilterChange('budgetRange', '')}>×</button>
              </span>
            )}
            {filters.location && (
              <span className="active-filter">
                Location: {filters.location}
                <button onClick={() => onFilterChange('location', '')}>×</button>
              </span>
            )}
            {filters.skills.map(skill => (
              <span key={skill} className="active-filter">
                Skill: {skill}
                <button onClick={() => onSkillToggle(skill)}>×</button>
              </span>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};

export default JobFilters;