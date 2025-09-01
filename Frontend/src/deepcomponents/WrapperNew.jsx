import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Wrapper = ({ token, handleLogout, children }) => {
  const navigate = useNavigate();

  const logout = () => {
    handleLogout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            <svg 
              //xmlns="http://www.w3.org/2000/svg" 
              className="me-2" 
              width="24" 
              height="24" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" 
              />
            </svg>
            Spring Travels
          </Link>
          
          <div className="navbar-nav me-auto">
            {token && (
              <Link className="nav-link" to="/my-bookings">My Bookings</Link>
            )}
          </div>

          <div className="d-flex">
            {token ? (
              <button className="btn btn-outline-danger" onClick={logout}>Logout</button>
            ) : (
              <>
                <Link className="btn btn-outline-primary me-2" to="/register">Register</Link>
                <Link className="btn btn-primary" to="/login">Login</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        <main>{children}</main>
      </div>

      <footer className="bg-light border-top mt-5">
        <div className="container py-3">
          <p className="text-center text-muted mb-0">
            &copy; {new Date().getFullYear()} TravelEase. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Wrapper;
