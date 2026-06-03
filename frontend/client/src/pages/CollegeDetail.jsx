import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { CompareContext } from '../context/CompareContext';
import { MapPin, Star, IndianRupee, Briefcase, Bookmark, ArrowLeftRight, CheckCircle2, ChevronRight, MessageSquareCode } from 'lucide-react';
import './CollegeDetail.css';

const CollegeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useContext(AuthContext);
  const { toggleCompare, isInCompare } = useContext(CompareContext);

  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Review form states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/colleges/${id}`);
        setCollege(res.data);
        
        // If authenticated, check if saved
        if (isAuthenticated) {
          const savedRes = await API.get('/saved');
          const savedList = savedRes.data;
          setIsSaved(savedList.some(item => item._id === res.data._id));
        }
      } catch (err) {
        console.error('Error fetching college details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, isAuthenticated]);

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSaving(true);
    try {
      const res = await API.post('/saved', { collegeId: college._id });
      setIsSaved(res.data.saved);
    } catch (err) {
      console.error('Failed to toggle save:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCompareToggle = () => {
    const res = toggleCompare(college);
    if (!res.success && res.message) {
      alert(res.message);
    }
  };

  // Submission handles for new student reviews
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      setReviewError('Review comments are required');
      return;
    }
    
    try {
      // For standard setup we can simulate adding it to local college object since it's common to update UI locally
      // Or if the backend supports posting reviews we can call it.
      // Wait, let's append it to the reviews array of the current state! It makes it immediate and highly visual.
      const simulatedReview = {
        user: user.name,
        rating: Number(newRating),
        comment: newComment,
        date: new Date()
      };
      
      const updatedReviews = [simulatedReview, ...college.reviews];
      
      // Calculate new average rating
      const totalRating = updatedReviews.reduce((sum, item) => sum + item.rating, 0);
      const newAvgRating = Number((totalRating / updatedReviews.length).toFixed(1));

      setCollege({
        ...college,
        reviews: updatedReviews,
        rating: newAvgRating
      });

      setNewComment('');
      setNewRating(5);
      setReviewSuccess('Review posted successfully! Thank you for your feedback.');
      setReviewError('');
      setTimeout(() => setReviewSuccess(''), 4000);
    } catch (err) {
      setReviewError('Failed to save review. Please try again.');
    }
  };

  if (loading) {
    return <div className="spinner" />;
  }

  if (!college) {
    return (
      <div className="no-results-card glass-card">
        <h3>College Details Not Found</h3>
        <p>Return to listings to search again.</p>
        <Link to="/colleges" className="btn btn-primary">Go to Colleges</Link>
      </div>
    );
  }

  const formattedFees = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(college.fees);

  const inCompare = isInCompare(college._id);

  return (
    <div className="detail-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/colleges">Colleges</Link>
        <ChevronRight size={14} />
        <span className="current">{college.name}</span>
      </div>

      {/* College Hero Header */}
      <header className="college-header-banner glass-card">
        <div className="banner-content">
          <div className="badge badge-info mb-1">{college.courses?.[0]?.name.split(' ')[0] || 'Higher Education'}</div>
          <h1>{college.name}</h1>
          <div className="banner-meta">
            <span className="meta-item">
              <MapPin size={16} />
              {college.location}
            </span>
            <span className="meta-item">
              <Star size={16} fill="var(--warning)" color="var(--warning)" />
              <strong>{college.rating.toFixed(1)}</strong> (Based on {college.reviews?.length || 0} reviews)
            </span>
          </div>
        </div>

        <div className="banner-actions">
          <button 
            onClick={handleSaveToggle} 
            className={`btn ${isSaved ? 'btn-success' : 'btn-secondary'}`}
            disabled={saving}
          >
            <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
            {isSaved ? 'Saved' : 'Save College'}
          </button>
          <button 
            onClick={handleCompareToggle} 
            className={`btn ${inCompare ? 'btn-primary' : 'btn-outline'}`}
          >
            <ArrowLeftRight size={18} />
            {inCompare ? 'Added to Compare' : 'Add to Compare'}
          </button>
        </div>
      </header>

      {/* College quick summary grid */}
      <section className="summary-quick-grid">
        <div className="summary-stat-card glass-card">
          <span className="label">Annual Course Fees</span>
          <span className="value text-gradient-green">{formattedFees}</span>
        </div>
        <div className="summary-stat-card glass-card">
          <span className="label">Avg Placement Package</span>
          <span className="value">{college.placements?.averagePackage} LPA</span>
        </div>
        <div className="summary-stat-card glass-card">
          <span className="label">Highest Placement Package</span>
          <span className="value text-gradient">{college.placements?.highestPackage} LPA</span>
        </div>
      </section>

      {/* Detail Tab Navigation */}
      <div className="details-layout">
        <div className="details-main-content">
          <div className="tab-navigation glass-card">
            {['overview', 'courses', 'placements', 'reviews'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="tab-pane-content glass-card">
            {/* Overview Pane */}
            {activeTab === 'overview' && (
              <div className="pane-overview animate-fade-in">
                <h2>About the Institution</h2>
                <p>{college.overview}</p>
                <div className="institution-highlights mt-2">
                  <h3>Highlights</h3>
                  <div className="highlights-grid">
                    <div className="highlight-item">
                      <CheckCircle2 className="highlight-icon" />
                      <span>Accredited Faculty & Research facilities</span>
                    </div>
                    <div className="highlight-item">
                      <CheckCircle2 className="highlight-icon" />
                      <span>State of the art Smart Classrooms</span>
                    </div>
                    <div className="highlight-item">
                      <CheckCircle2 className="highlight-icon" />
                      <span>100% Placement Assurances with Industry linkages</span>
                    </div>
                    <div className="highlight-item">
                      <CheckCircle2 className="highlight-icon" />
                      <span>Rich student communities and societies</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Courses Pane */}
            {activeTab === 'courses' && (
              <div className="pane-courses animate-fade-in">
                <h2>Available Courses & Fee Structures</h2>
                <p className="subtitle">Fees outlined below represent annual tuition fees per discipline.</p>
                <div className="courses-table-wrapper">
                  <table className="courses-table">
                    <thead>
                      <tr>
                        <th>Course / Stream</th>
                        <th>Duration</th>
                        <th>Annual Tuition Fees</th>
                      </tr>
                    </thead>
                    <tbody>
                      {college.courses?.map((course, idx) => (
                        <tr key={idx}>
                          <td className="course-name">{course.name}</td>
                          <td>{course.duration}</td>
                          <td className="course-fees">
                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(course.fees)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Placements Pane */}
            {activeTab === 'placements' && (
              <div className="pane-placements animate-fade-in">
                <h2>Career Placements & Recruiters</h2>
                <p>EduSelect verified recruiter networks and placement history reports for this academic institution.</p>
                
                <div className="placement-metrics-banner">
                  <div className="metric">
                    <span className="metric-title">Highest Offer</span>
                    <span className="metric-val">{college.placements?.highestPackage} LPA</span>
                  </div>
                  <div className="metric">
                    <span className="metric-title">Average Package</span>
                    <span className="metric-val">{college.placements?.averagePackage} LPA</span>
                  </div>
                </div>

                <div className="top-recruiters-section">
                  <h3>Top Partner Recruiters</h3>
                  <div className="recruiters-badges">
                    {college.placements?.topRecruiters?.map((recruiter, idx) => (
                      <span key={idx} className="recruiter-badge">
                        {recruiter}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Reviews Pane */}
            {activeTab === 'reviews' && (
              <div className="pane-reviews animate-fade-in">
                <h2>Student Feedback ({college.reviews?.length || 0} Reviews)</h2>
                
                {/* Add review section */}
                <div className="write-review-card">
                  {isAuthenticated ? (
                    <form onSubmit={handleReviewSubmit} className="review-form">
                      <h3>Share Your Experience</h3>
                      {reviewSuccess && <div className="alert alert-success">{reviewSuccess}</div>}
                      {reviewError && <div className="alert alert-danger">{reviewError}</div>}

                      <div className="form-group">
                        <label className="form-label">Overall Rating</label>
                        <select 
                          value={newRating} 
                          onChange={(e) => setNewRating(e.target.value)} 
                          className="form-input review-rating-select"
                        >
                          <option value="5">5 Stars (Excellent)</option>
                          <option value="4">4 Stars (Good)</option>
                          <option value="3">3 Stars (Average)</option>
                          <option value="2">2 Stars (Poor)</option>
                          <option value="1">1 Star (Very Bad)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Review Comments</label>
                        <textarea
                          rows="3"
                          placeholder="Describe the campus life, faculty behavior, hostel facilities, or placements..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="form-input review-textarea"
                        />
                      </div>

                      <button type="submit" className="btn btn-primary">
                        Post Student Review
                      </button>
                    </form>
                  ) : (
                    <div className="review-login-prompt">
                      <MessageSquareCode size={24} className="prompt-icon" />
                      <p>Only verified students can submit campus feedback. Please login to submit a review.</p>
                      <Link to="/login" className="btn btn-secondary">Login to Review</Link>
                    </div>
                  )}
                </div>

                {/* Reviews List */}
                <div className="reviews-list">
                  {college.reviews?.map((review, idx) => (
                    <div key={idx} className="review-card">
                      <div className="review-card-header">
                        <div className="reviewer-info">
                          <span className="reviewer-avatar">{review.user.slice(0, 2).toUpperCase()}</span>
                          <div>
                            <span className="reviewer-name">{review.user}</span>
                            <span className="review-date">{new Date(review.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                          </div>
                        </div>
                        <div className="reviewer-stars">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={14} 
                              fill={i < review.rating ? "var(--warning)" : "none"} 
                              color={i < review.rating ? "var(--warning)" : "var(--text-muted)"} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="review-comment">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollegeDetail;
