import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CompareContext } from '../context/CompareContext';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { Trash2, Plus, ExternalLink, Bookmark, Check, ShieldAlert } from 'lucide-react';
import './CompareColleges.css';

const CompareColleges = () => {
  const { compareList, removeFromCompare, addToCompare, clearCompare } = useContext(CompareContext);
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  // Search dropdown modal states
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [activeSlotIdx, setActiveSlotIdx] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // Saving comparison states
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [savingComp, setSavingComp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch search results whenever search text changes
  useEffect(() => {
    const searchColleges = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      setLoadingSearch(true);
      try {
        const res = await API.get(`/colleges?limit=5&search=${encodeURIComponent(searchQuery)}`);
        setSearchResults(res.data.colleges);
      } catch (err) {
        console.error('Error searching colleges in Compare:', err);
      } finally {
        setLoadingSearch(false);
      }
    };

    const timer = setTimeout(searchColleges, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const openSearchForSlot = (idx) => {
    setActiveSlotIdx(idx);
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchModal(true);
  };

  const handleSelectCollege = (college) => {
    const res = addToCompare(college);
    if (!res.success) {
      alert(res.message);
    }
    setShowSearchModal(false);
  };

  const handleSaveComparison = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (compareList.length < 2) {
      setErrorMsg('You need to add at least 2 colleges to save a comparison.');
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }

    setSavingComp(true);
    try {
      const ids = compareList.map(item => item._id);
      await API.post('/saved/comparisons', { colleges: ids });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to save comparison:', err);
      setErrorMsg('Failed to save comparison. Please try again.');
    } finally {
      setSavingComp(false);
    }
  };

  // Build columns
  // We want to fill 3 slots. If compareList has 1 college, slots will be: [College0, EmptySlot1, EmptySlot2]
  const slots = [0, 1, 2];

  return (
    <div className="compare-page">
      <div className="compare-header">
        <div>
          <h1>Compare <span className="text-gradient">Colleges</span></h1>
          <p className="compare-subtitle">Analyze academic fee structures, average packages, and ratings side-by-side.</p>
        </div>
        <div className="compare-header-actions">
          {compareList.length > 0 && (
            <button onClick={clearCompare} className="btn btn-secondary btn-sm">
              Clear All
            </button>
          )}
          <button 
            onClick={handleSaveComparison}
            disabled={savingComp || compareList.length === 0}
            className="btn btn-primary btn-sm save-comp-btn"
          >
            <Bookmark size={16} />
            {savingComp ? 'Saving...' : 'Save Comparison'}
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="alert alert-success save-alert animate-fade-in">
          <Check size={16} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          Comparison group saved successfully to your dashboard!
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger save-alert animate-fade-in">
          <ShieldAlert size={16} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          {errorMsg}
        </div>
      )}

      {/* Grid containing 3 slots */}
      <div className="compare-grid">
        {slots.map((idx) => {
          const college = compareList[idx];

          if (college) {
            return (
              <div key={college._id} className="compare-column glass-card">
                <div className="column-header">
                  <button 
                    onClick={() => removeFromCompare(college._id)}
                    className="remove-col-btn"
                    title="Remove College"
                  >
                    <Trash2 size={16} />
                  </button>
                  <span className="col-badge">{college.courses?.[0]?.name.split(' ')[0] || 'UG'}</span>
                </div>
                <div className="column-main-info">
                  <h3 className="col-name">{college.name}</h3>
                  <span className="col-location">{college.location}</span>
                </div>
                
                <div className="compare-metrics-list">
                  <div className="metric-item">
                    <span className="m-label">Annual Tuition Fees</span>
                    <span className="m-val text-gradient-green">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(college.fees)}
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="m-label">Placement Average</span>
                    <span className="m-val">{college.placements?.averagePackage} LPA</span>
                  </div>
                  <div className="metric-item">
                    <span className="m-label">Highest Package</span>
                    <span className="m-val text-gradient">{college.placements?.highestPackage} LPA</span>
                  </div>
                  <div className="metric-item">
                    <span className="m-label">Overall Rating</span>
                    <span className="m-val rating-val">
                      {college.rating.toFixed(1)} ★
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="m-label">Top recruiters</span>
                    <span className="m-val recruiters-small">
                      {college.placements?.topRecruiters?.slice(0, 3).join(', ')}
                    </span>
                  </div>
                </div>

                <div className="column-footer">
                  <Link to={`/colleges/${college._id}`} className="btn btn-secondary col-btn">
                    <span>Full Details</span>
                    <ExternalLink size={14} />
                  </Link>
                </div>
              </div>
            );
          } else {
            return (
              <div key={`empty-${idx}`} className="compare-column empty-column glass-card">
                <button onClick={() => openSearchForSlot(idx)} className="add-college-slot-btn">
                  <div className="plus-icon-wrapper">
                    <Plus size={28} />
                  </div>
                  <span>Add College to Compare</span>
                </button>
              </div>
            );
          }
        })}
      </div>

      {/* Comparison Grid Table View */}
      {compareList.length >= 2 && (
        <section className="comparison-table-section glass-card">
          <h2>Comparison Matrix</h2>
          <div className="table-responsive">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Academic Parameter</th>
                  {compareList.map(item => (
                    <th key={item._id}>{item.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="table-param-name">Annual Fees</td>
                  {compareList.map(item => (
                    <td key={item._id} className="fees-highlight">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(item.fees)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="table-param-name">Rating Score</td>
                  {compareList.map(item => (
                    <td key={item._id} className="rating-highlight">
                      {item.rating.toFixed(1)} ★ / 5.0
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="table-param-name">Average Package</td>
                  {compareList.map(item => (
                    <td key={item._id} className="pkg-highlight">{item.placements?.averagePackage} LPA</td>
                  ))}
                </tr>
                <tr>
                  <td className="table-param-name">Highest Package</td>
                  {compareList.map(item => (
                    <td key={item._id} className="pkg-highlight">{item.placements?.highestPackage} LPA</td>
                  ))}
                </tr>
                <tr>
                  <td className="table-param-name">Location</td>
                  {compareList.map(item => (
                    <td key={item._id}>{item.location}</td>
                  ))}
                </tr>
                <tr>
                  <td className="table-param-name">Courses (Count)</td>
                  {compareList.map(item => (
                    <td key={item._id}>{item.courses?.length || 0} Streams available</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Search Modal */}
      {showSearchModal && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-fade-in">
            <div className="modal-header">
              <h3>Search Colleges</h3>
              <button onClick={() => setShowSearchModal(false)} className="close-modal-btn">
                <Trash2 size={16} style={{ color: 'var(--text-muted)' }} />
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                placeholder="Type college name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input search-modal-input"
                autoFocus
              />

              {loadingSearch ? (
                <div className="spinner" />
              ) : searchResults.length === 0 ? (
                <p className="no-search-results">
                  {searchQuery ? 'No matching colleges found.' : 'Type to search 75+ colleges...'}
                </p>
              ) : (
                <div className="search-results-list">
                  {searchResults.map((col) => {
                    const isDisabled = compareList.some(item => item._id === col._id);
                    return (
                      <button
                        key={col._id}
                        onClick={() => !isDisabled && handleSelectCollege(col)}
                        disabled={isDisabled}
                        className={`search-result-item-btn ${isDisabled ? 'disabled' : ''}`}
                      >
                        <div className="item-info">
                          <span className="item-name">{col.name}</span>
                          <span className="item-meta">{col.location} • {col.placements?.averagePackage} LPA Avg</span>
                        </div>
                        {isDisabled ? (
                          <span className="already-added">Added</span>
                        ) : (
                          <Plus size={16} />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareColleges;
