import React from 'react';
import { School } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="footer-logo">
            <School className="logo-icon" />
            <span>Edu<strong>Select</strong></span>
          </div>
          <p className="footer-desc">
            Discover, compare, and save the finest universities and engineering institutes. Make informed choices for your prospective higher education.
          </p>
        </div>
        <div className="footer-links-grid">
          <div className="footer-column">
            <h4>Explore</h4>
            <ul>
              <li><a href="/colleges">All Colleges</a></li>
              <li><a href="/compare">Comparison Tool</a></li>
              <li><a href="/colleges?rating=4.5">Top Rated</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Categories</h4>
            <ul>
              <li><a href="/colleges?search=Engineering">Engineering</a></li>
              <li><a href="/colleges?search=Management">Business Schools</a></li>
              <li><a href="/colleges?search=Sciences">Pure Sciences</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Support</h4>
            <ul>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">FAQ Guide</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} EduSelect. Crafted for visual excellence & premium user experience.</p>
      </div>
    </footer>
  );
};

export default Footer;
