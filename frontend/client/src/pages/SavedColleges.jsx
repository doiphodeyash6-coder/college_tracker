import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CompareContext } from '../context/CompareContext';
import API from '../services/api';
import CollegeCard from '../components/CollegeCard';
import { Bookmark, ArrowLeftRight, Trash2, ArrowRight } from 'lucide-react';
import './SavedColleges.css';

const SavedColleges = () => {
  const { isAuthenticated, loading: authLoading } = useContext(AuthContext);
  const { clearCompare, addToCompare } = useContext(CompareContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('colleges');
  const [savedColleges, setSavedColleges] = useState([]);
  const [savedComparisons, setSavedComparisons] = useState([]);
  
  const [loadingColleges, setLoadingColleges] = useState(true);
  const [loadingComparisons, setLoadingComparisons] = useState(true);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load saved colleges
  useEffect(() => {
    const fetchSavedColleges = async () => {
      if (!isAuthenticated) return;
      setLoadingColleges(true);
      try {
        const res = await API.get('/saved');
        setSavedColleges(res.data);
      } catch (err) {
        console.error('Error fetching saved colleges:', err);
      } finally {
        setLoadingColleges(false);
      }
    };

    fetchSavedColleges();
  }, [isAuthenticated]);

  // Load saved comparisons
  useEffect(() => {
    const fetchSavedComparisons = async () => {
      if (!isAuthenticated) return;
      setLoadingComparisons(true);
      try {
        const res = await API.get('/saved/comparisons');
        setSavedComparisons(res.data);
      } catch (err) {
        console.error('Error fetching saved comparisons:', err);
      } finally {
        setLoadingComparisons(false);
      }
    };

    fetchSavedComparisons();
  }, [isAuthenticated]);

  const handleUnsaveCallback = (collegeId, isSaved) => {
    // If it's unsaved, remove from current list
    if (!isSaved) {
      setSavedColleges(prev => prev.filter(col => col._id !== collegeId));
    }
  };

  const handleDeleteComparison = async (compId) => {
    try {
      await API.delete(`/saved/comparisons/${compId}`);
      setSavedComparisons(prev => prev.filter(c => c._id !== compId));
    } catch (err) {
      console.error('Error deleting comparison:', err);
    }
  };

  const handleLoadComparison = (comparison) => {
    // Clear current comparison
    clearCompare();
    // Add each college from this saved comparison
    comparison.colleges.forEach(col => {
      addToCompare(col);
    });
    // Redirect to comparison view page
    navigate('/compare');
  };

  if (authLoading) {
    return <div className="spinner" />;
  }

  return (
    <div className="saved-items-page">
      <div className="saved-items-header">
        <h1>Saved <span className="text-gradient">Dashboard</span></h1>
        <p className="saved-items-subtitle">Manage your bookmarked colleges and saved comparison checklists.</p>
      </div>

      {/* Tabs */}
      <div className="saved-tabs glass-card">
        <button
          onClick={() => setActiveTab('colleges')}
          className={`saved-tab-btn ${activeTab === 'colleges' ? 'active' : ''}`}
        >
          <Bookmark size={16} />
          <span>Saved Colleges ({savedColleges.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('comparisons')}
          className={`saved-tab-btn ${activeTab === 'comparisons' ? 'active' : ''}`}
        >
          <ArrowLeftRight size={16} />
          <span>Saved Comparisons ({savedComparisons.length})</span>
        </button>
      </div>

      {/* Colleges list view */}
      {activeTab === 'colleges' && (
        <div className="saved-tab-content">
          {loadingColleges ? (
            <div className="spinner" />
          ) : savedColleges.length === 0 ? (
            <div className="empty-saved-card glass-card">
              <Bookmark size={40} className="empty-icon" />
              <h3>Your Bookmarks are Empty</h3>
              <p>Explore colleges and click the bookmark badge to save institutions for quick access here.</p>
              <Link to="/colleges" className="btn btn-primary">
                Browse Colleges
              </Link>
            </div>
          ) : (
            <div className="saved-colleges-grid">
              {savedColleges.map(col => (
                <CollegeCard 
                  key={col._id} 
                  college={col} 
                  isSavedInit={true} 
                  onToggleSaveCallback={handleUnsaveCallback}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Comparisons list view */}
      {activeTab === 'comparisons' && (
        <div className="saved-tab-content">
          {loadingComparisons ? (
            <div className="spinner" />
          ) : savedComparisons.length === 0 ? (
            <div className="empty-saved-card glass-card">
              <ArrowLeftRight size={40} className="empty-icon" />
              <h3>No Saved Comparisons</h3>
              <p>Add 2 or 3 colleges in the comparison portal and click "Save Comparison" to record your matrix.</p>
              <Link to="/compare" className="btn btn-primary">
                Open Comparison Tool
              </Link>
            </div>
          ) : (
            <div className="saved-comparisons-list">
              {savedComparisons.map((comp) => (
                <div key={comp._id} className="saved-comparison-row glass-card">
                  <div className="comp-row-info">
                    <div className="comp-colleges-names">
                      {comp.colleges.map((col, idx) => (
                        <React.Fragment key={col._id}>
                          <span className="comp-col-name-item">{col.name}</span>
                          {idx < comp.colleges.length - 1 && <span className="vs-tag">vs</span>}
                        </React.Fragment>
                      ))}
                    </div>
                    <span className="comp-date">Saved on {new Date(comp.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>

                  <div className="comp-row-actions">
                    <button 
                      onClick={() => handleLoadComparison(comp)} 
                      className="btn btn-success comp-action-btn"
                    >
                      <span>Load Matrix</span>
                      <ArrowRight size={14} />
                    </button>
                    <button 
                      onClick={() => handleDeleteComparison(comp._id)} 
                      className="btn btn-danger comp-action-btn-del"
                      title="Delete Saved Comparison"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedColleges;
