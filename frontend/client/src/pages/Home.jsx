import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, GraduationCap, Award, Compass, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import API from '../services/api';
import CollegeCard from '../components/CollegeCard';
import './Home.css';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredColleges, setFeaturedColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await API.get('/colleges?limit=3&sortBy=rating');
        setFeaturedColleges(res.data.colleges);
      } catch (err) {
        console.error('Error fetching featured colleges:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/colleges');
    }
  };

  const handleCategoryClick = (category) => {
    navigate(`/colleges?search=${encodeURIComponent(category)}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="badge badge-info hero-badge animate-float">
            <Zap size={12} style={{ marginRight: '4px' }} />
            Discover Your Future Career Path
          </div>
          <h1 className="hero-title">
            Find & Compare The Best <br />
            <span className="text-gradient">Colleges in India</span>
          </h1>
          <p className="hero-subtitle">
            Explore fees, ratings, placements, and reviews for 75+ prestigious institutions. Side-by-side comparison made simple.
          </p>

          <form onSubmit={handleSearchSubmit} className="search-bar-form">
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search colleges by name, location, or courses (e.g. IIT, Computer Science)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn">
              Search Now
            </button>
          </form>

          {/* Quick Categories */}
          <div className="quick-categories">
            <span className="category-label">Popular Fields:</span>
            <div className="category-buttons">
              <button onClick={() => handleCategoryClick('Engineering')} className="category-tag">
                Engineering
              </button>
              <button onClick={() => handleCategoryClick('Management')} className="category-tag">
                Management (MBA)
              </button>
              <button onClick={() => handleCategoryClick('Sciences')} className="category-tag">
                Sciences
              </button>
              <button onClick={() => handleCategoryClick('Arts')} className="category-tag">
                Arts & Humanities
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature stats */}
      <section className="features-stats-section">
        <div className="stat-card glass-card">
          <div className="stat-icon-wrapper p-indigo">
            <GraduationCap size={24} />
          </div>
          <h3>75+ Verified Colleges</h3>
          <p>Comprehensive databases of verified academic institutions across India.</p>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-icon-wrapper p-purple">
            <Award size={24} />
          </div>
          <h3>Side-by-Side Compare</h3>
          <p>Easily compare fees, ratings, packages, and courses side-by-side.</p>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-icon-wrapper p-pink">
            <Compass size={24} />
          </div>
          <h3>Student Reviews</h3>
          <p>Read real and unfiltered student feedback about placements and hostels.</p>
        </div>
      </section>

      {/* Featured Colleges Section */}
      <section className="featured-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Featured Colleges</h2>
            <p className="section-subtitle">Top-rated institutions selected by academic standing and student reviews</p>
          </div>
          <Link to="/colleges" className="btn btn-outline view-all-btn">
            View All Colleges
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="colleges-grid">
            {featuredColleges.map((college) => (
              <CollegeCard key={college._id} college={college} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
