import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CompareContext } from '../context/CompareContext';
import { School, Bookmark, ArrowLeftRight, LogOut, LogIn, UserPlus } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { compareList } = useContext(CompareContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <School className="logo-icon" />
          <span>Edu<strong className="text-gradient">Select</strong></span>
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Home
          </NavLink>
          <NavLink to="/colleges" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Colleges
          </NavLink>
          <NavLink to="/compare" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span className="compare-nav-item">
              Compare
              {compareList.length > 0 && <span className="nav-badge">{compareList.length}</span>}
            </span>
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/saved" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Saved Items
            </NavLink>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="user-menu">
              <span className="username">Hi, {user.name.split(' ')[0]}</span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm nav-logout-btn">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary btn-sm">
                <LogIn size={16} />
                <span>Login</span>
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                <UserPlus size={16} />
                <span>Register</span>
              </Link>
            </div>
          )
        }
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
