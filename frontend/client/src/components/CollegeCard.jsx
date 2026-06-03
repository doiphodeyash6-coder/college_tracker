import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CompareContext } from '../context/CompareContext';
import { MapPin, Star, IndianRupee, Briefcase, Bookmark, ArrowLeftRight } from 'lucide-react';
import API from '../services/api';
import './CollegeCard.css';

const CollegeCard = ({ college, isSavedInit = false, onToggleSaveCallback }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const { toggleCompare, isInCompare } = useContext(CompareContext);
  const navigate = useNavigate();

  const [isSaved, setIsSaved] = useState(isSavedInit);
  const [saving, setSaving] = useState(false);

  const handleSaveToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setSaving(true);
    try {
      const res = await API.post('/saved', { collegeId: college._id });
      setIsSaved(res.data.saved);
      if (onToggleSaveCallback) {
        onToggleSaveCallback(college._id, res.data.saved);
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCompareToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompare(college);
    if (!res.success && res.message) {
      alert(res.message);
    }
  };

  const formattedFees = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    style: 'currency',
    currency: 'INR'
  }).format(college.fees);

  const inCompare = isInCompare(college._id);

  return (
    <div className="glass-card college-card">
      <div className="card-header">
        <span className="card-badge">{college.courses?.[0]?.name.split(' ')[0] || 'UG'}</span>
        <button 
          className={`save-btn ${isSaved ? 'active' : ''}`} 
          onClick={handleSaveToggle}
          disabled={saving}
          title={isSaved ? "Remove from Saved" : "Save College"}
        >
          <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <Link to={`/colleges/${college._id}`} className="card-body-link">
        <div className="card-content">
          <h3 className="college-name">{college.name}</h3>
          
          <div className="meta-row">
            <span className="location-tag">
              <MapPin size={14} />
              {college.location}
            </span>
            <span className="rating-tag">
              <Star size={14} fill="var(--warning)" color="var(--warning)" />
              {college.rating.toFixed(1)}
            </span>
          </div>

          <p className="college-overview-snippet">
            {college.overview.slice(0, 100)}...
          </p>

          <div className="divider" />

          <div className="stats-row">
            <div className="stat-box">
              <span className="stat-label">Avg Package</span>
              <span className="stat-value">
                <Briefcase size={14} className="stat-icon-package" />
                {college.placements?.averagePackage} LPA
              </span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Annual Fees</span>
              <span className="stat-value text-gradient-green">
                {formattedFees}
              </span>
            </div>
          </div>
        </div>
      </Link>

      <div className="card-footer">
        <Link to={`/colleges/${college._id}`} className="btn btn-secondary card-action-btn">
          View Details
        </Link>
        <button 
          className={`btn card-action-btn compare-toggle-btn ${inCompare ? 'in-compare' : 'btn-outline'}`}
          onClick={handleCompareToggle}
        >
          <ArrowLeftRight size={14} />
          {inCompare ? 'Added' : 'Compare'}
        </button>
      </div>
    </div>
  );
};

export default CollegeCard;
