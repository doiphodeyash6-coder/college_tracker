import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import CollegeCard from '../components/CollegeCard';
import { Search, SlidersHorizontal, X, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import './CollegeListing.css';

const CollegeListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Local filter states synchronizing with URL search parameters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedLocations, setSelectedLocations] = useState(
    searchParams.get('location')?.split(',').filter(Boolean) || []
  );
  const [maxFees, setMaxFees] = useState(Number(searchParams.get('maxFees')) || 600000);
  const [minRating, setMinRating] = useState(Number(searchParams.get('rating')) || 0);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'rating');
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);

  // API result states
  const [colleges, setColleges] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);

  // Sync state with URL parameter changes (e.g. from Home search or back navigation)
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    setSelectedLocations(searchParams.get('location')?.split(',').filter(Boolean) || []);
    setMaxFees(Number(searchParams.get('maxFees')) || 600000);
    setMinRating(Number(searchParams.get('rating')) || 0);
    setSortBy(searchParams.get('sortBy') || 'rating');
    setCurrentPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  // Fetch data whenever filters change
  useEffect(() => {
    const fetchColleges = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.set('page', currentPage);
        queryParams.set('limit', 6); // 6 per page is perfect for UI spacing

        if (searchQuery) queryParams.set('search', searchQuery);
        
        if (selectedLocations.length > 0) {
          selectedLocations.forEach(loc => queryParams.append('location', loc));
        }

        if (maxFees < 600000) {
          queryParams.set('maxFees', maxFees);
        }

        if (minRating > 0) {
          queryParams.set('rating', minRating);
        }

        if (sortBy) {
          queryParams.set('sortBy', sortBy);
        }

        const res = await API.get(`/colleges?${queryParams.toString()}`);
        setColleges(res.data.colleges);
        setTotalPages(res.data.pagination.totalPages);
        setTotalResults(res.data.pagination.totalColleges);
        
        if (res.data.filters?.locations) {
          setAvailableLocations(res.data.filters.locations);
        }
      } catch (err) {
        console.error('Error fetching colleges listing:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [searchQuery, selectedLocations, maxFees, minRating, sortBy, currentPage]);

  // Update url params helper
  const updateUrlParams = (newParams) => {
    const params = new URLSearchParams(searchParams);
    
    // Default resets or updates
    Object.keys(newParams).forEach(key => {
      const val = newParams[key];
      if (val === undefined || val === null || val === '' || val === 0 || (Array.isArray(val) && val.length === 0)) {
        params.delete(key);
      } else if (Array.isArray(val)) {
        params.set(key, val.join(','));
      } else {
        params.set(key, val);
      }
    });

    // Reset page on filter changes
    if (!newParams.page) {
      params.set('page', 1);
      setCurrentPage(1);
    }

    setSearchParams(params);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateUrlParams({ search: searchQuery });
  };

  const handleLocationToggle = (location) => {
    const updated = selectedLocations.includes(location)
      ? selectedLocations.filter(loc => loc !== location)
      : [...selectedLocations, location];
    
    setSelectedLocations(updated);
    updateUrlParams({ location: updated });
  };

  const handleFeesChange = (e) => {
    const val = Number(e.target.value);
    setMaxFees(val);
  };

  const handleFeesMouseUp = () => {
    updateUrlParams({ maxFees });
  };

  const handleRatingSelect = (rating) => {
    const val = minRating === rating ? 0 : rating;
    setMinRating(val);
    updateUrlParams({ rating: val });
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    setSortBy(val);
    updateUrlParams({ sortBy: val });
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      updateUrlParams({ page });
    }
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedLocations([]);
    setMaxFees(600000);
    setMinRating(0);
    setSortBy('rating');
    setCurrentPage(1);
    setSearchParams({});
  };

  return (
    <div className="listing-page">
      <div className="listing-header">
        <div>
          <h1>Explore <span className="text-gradient">Colleges</span></h1>
          <p className="listing-results-count">{totalResults} colleges matching your preferences</p>
        </div>
        <button onClick={resetAllFilters} className="btn btn-secondary btn-sm reset-all-btn">
          Reset Filters
        </button>
      </div>

      <div className="listing-layout">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar glass-card">
          <div className="sidebar-title">
            <SlidersHorizontal size={18} />
            <h2>Filters</h2>
          </div>

          <div className="filter-group">
            <h3 className="filter-label">Search</h3>
            <form onSubmit={handleSearchSubmit} className="sidebar-search-form">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input sidebar-search-input"
              />
              <button type="submit" className="sidebar-search-btn">
                <Search size={16} />
              </button>
            </form>
          </div>

          <div className="filter-group">
            <h3 className="filter-label">Location</h3>
            <div className="checkbox-list">
              {availableLocations.map((loc) => (
                <label key={loc} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedLocations.includes(loc)}
                    onChange={() => handleLocationToggle(loc)}
                  />
                  <span>{loc}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-label">Max Annual Tuition Fees</h3>
            <div className="fees-slider-wrapper">
              <input
                type="range"
                min="10000"
                max="600000"
                step="10000"
                value={maxFees}
                onChange={handleFeesChange}
                onMouseUp={handleFeesMouseUp}
                onTouchEnd={handleFeesMouseUp}
                className="range-slider"
              />
              <div className="fees-slider-labels">
                <span>10k</span>
                <span className="current-fees-val">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(maxFees)}
                </span>
                <span>6L+</span>
              </div>
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-label">Minimum Rating</h3>
            <div className="rating-selector">
              {[4.5, 4.0, 3.5, 3.0].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRatingSelect(star)}
                  className={`rating-selector-btn ${minRating === star ? 'active' : ''}`}
                >
                  <span>{star}★ & above</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results grid */}
        <main className="listing-results">
          {/* Sorting & layout view info */}
          <div className="results-toolbar glass-card">
            <div className="toolbar-info">
              <span>Showing results {colleges.length > 0 ? (currentPage - 1) * 6 + 1 : 0} - {Math.min(currentPage * 6, totalResults)} of {totalResults}</span>
            </div>
            <div className="toolbar-actions">
              <div className="sort-select-wrapper">
                <ArrowUpDown size={14} className="sort-icon" />
                <select value={sortBy} onChange={handleSortChange} className="sort-select">
                  <option value="rating">Sort: Rating (High to Low)</option>
                  <option value="package">Sort: Placement Average</option>
                  <option value="feesAsc">Sort: Fees (Low to High)</option>
                  <option value="feesDesc">Sort: Fees (High to Low)</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : colleges.length === 0 ? (
            <div className="no-results-card glass-card">
              <h3>No Colleges Found</h3>
              <p>Try resetting filters or searching for another university name/discipline.</p>
              <button onClick={resetAllFilters} className="btn btn-primary">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="listing-grid">
              {colleges.map((college) => (
                <CollegeCard key={college._id} college={college} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-wrapper">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn btn-secondary pagination-btn"
              >
                <ChevronLeft size={16} />
                <span>Prev</span>
              </button>

              <div className="pagination-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`pagination-num-btn ${currentPage === pageNum ? 'active' : ''}`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="btn btn-secondary pagination-btn"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CollegeListing;
