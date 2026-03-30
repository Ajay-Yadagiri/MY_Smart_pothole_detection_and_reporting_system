import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaRoad } from 'react-icons/fa';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <nav className="bg-navy-light shadow-md border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2 group">
            <FaRoad className="text-orange-accent text-2xl group-hover:scale-110 transition-transform" />
            <span className="font-bold text-xl tracking-tight text-white group-hover:text-gray-200 transition-colors">RoadAlert AI</span>
          </Link>
          
          <div className="flex items-center space-x-6">
            {!isAdminRoute && (
              <Link to="/admin/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                Admin Panel
              </Link>
            )}
            {isAdminRoute && token && (
              <button 
                onClick={handleLogout}
                className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors"
              >
                Logout
              </button>
            )}
            {!isAdminRoute && (
              <Link to="/report" className="bg-orange-accent hover:bg-orange-500 text-white px-5 py-2 rounded-lg font-semibold transition-all duration-300 shadow-lg shadow-orange-accent/30 hover:shadow-orange-accent/50 hover:-translate-y-0.5">
                Report Issue
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
