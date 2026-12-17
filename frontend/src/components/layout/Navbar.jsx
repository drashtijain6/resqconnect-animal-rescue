import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "../ui/button";
import { Menu, X, Heart, User } from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem("resq_user");
    if (userStr) {
      const user = JSON.parse(userStr);
      setIsLoggedIn(true);
      setUserRole(user.role);
    } else {
      setIsLoggedIn(false);
      setUserRole(null);
    }
  }, [location]);

  const getDashboardPath = () => {
    if (userRole === "ngo") return "/ngo/dashboard";
    if (userRole === "volunteer") return "/dashboard/volunteer";
    if (userRole === "admin") return "/ngo/dashboard";
    return "/dashboard/volunteer";
  };

  const handleLogout = () => {
    localStorage.removeItem("resq_user");
    localStorage.removeItem("resq_token");
    setIsLoggedIn(false);
    setMobileMenuOpen(false);
    navigate("/");
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section - Left */}
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <div className="bg-gradient-to-br from-blue-600 to-green-600 p-1.5 rounded-lg">
              <Heart className="h-5 w-5 text-white" fill="white" />
            </div>
            <span className="text-xl font-bold text-gray-900">ResQ</span>
            <span className="text-xl font-bold text-green-600">Connect</span>
          </Link>

          {/* Navigation Links - Center */}
          <div className="hidden md:flex items-center space-x-6">
            {userRole === "volunteer" ? (
              <>
                <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  Home
                </Link>
                <Link to="/dashboard/volunteer" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  Dashboard
                </Link>
                <Link to="/rescues" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  Rescue Cases
                </Link>
                <Link to="/dashboard/volunteer?tab=work" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  My Missions
                </Link>
                <Link to="/dashboard/volunteer?tab=history" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  History
                </Link>
              </>
            ) : (
              <>
                <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  Home
                </Link>
                <Link to="/report-rescue" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  Report Rescue
                </Link>
                <Link to="/donate" className="text-gray-700 hover:text-blue-600 font-medium text-sm transition-colors">
                  Donate
                </Link>
              </>
            )}
          </div>

          {/* Desktop Navigation - Right */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Auth Buttons */}
            {!isLoggedIn ? (
              <div className="flex items-center space-x-3">
                <Link to="/login">
                  <Button variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    Sign Up
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                {isLoggedIn && (userRole === "ngo" || userRole === "volunteer" || userRole === "admin") && (
                  <Link to={getDashboardPath()}>
                    <Button variant="ghost" className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 font-semibold">
                      Dashboard
                    </Button>
                  </Link>
                )}
                <Link to="/profile">
                  <Button variant="ghost" className="text-gray-700 hover:bg-blue-50 flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Profile</span>
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  onClick={handleLogout} 
                  className="text-gray-700 hover:bg-red-50 hover:text-red-600"
                >
                  Logout
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:bg-blue-50"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-2 border-t mt-2">
            <div className="flex flex-col space-y-2">
              {userRole === "volunteer" ? (
                <>
                  <Link
                    to="/"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    to="/dashboard/volunteer"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/rescues"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Rescue Cases
                  </Link>
                  <Link
                    to="/dashboard/volunteer?tab=work"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Missions
                  </Link>
                  <Link
                    to="/dashboard/volunteer?tab=history"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    History
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    to="/report-rescue"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Report Rescue
                  </Link>
                  <Link
                    to="/donate"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Donate
                  </Link>
                </>
              )}
              <hr className="my-1 border-gray-100" />
              {!isLoggedIn ? (
                <>
                  <Link
                    to="/login"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-3 py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              ) : (
                <>
                  {isLoggedIn && (userRole === "ngo" || userRole === "volunteer" || userRole === "admin") && (
                    <Link
                      to={getDashboardPath()}
                      className="px-3 py-2 text-blue-600 font-bold hover:bg-blue-50 rounded-md"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className="px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-md"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
