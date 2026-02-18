// src/components/Navbar.jsx
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Shield, 
  LogOut, 
  User,
  BarChart3,
  Settings
} from "lucide-react";
import { isAdmin } from "../utils/roleCheck";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = localStorage.getItem("userName") || "User";
  const userRole = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Don't show navbar on login/register pages
  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <Link to="/" className="navbar-brand">
            <div className="brand-logo">
              <BarChart3 size={24} strokeWidth={2} />
            </div>
            <div className="brand-text">
              <span className="brand-name">PortfolioAI</span>
              <span className="brand-tagline">Intelligent Investing</span>
            </div>
          </Link>
        </div>

        <div className="navbar-right">
          <div className="nav-links">
            <Link 
              to="/dashboard" 
              className={`nav-link ${location.pathname === "/dashboard" ? "active" : ""}`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            
            {isAdmin() && (
              <Link 
                to="/admin" 
                className={`nav-link ${location.pathname === "/admin" ? "active" : ""}`}
              >
                <Shield size={18} />
                <span>Admin</span>
              </Link>
            )}
          </div>

          <div className="user-menu">
            <div className="user-avatar">
              <User size={18} />
            </div>
            <div className="user-info">
              <span className="user-name">{userName}</span>
              <span className={`user-role role-${userRole}`}>
                {userRole === "admin" ? "Administrator" : "Member"}
              </span>
            </div>
            <button onClick={handleLogout} className="logout-button">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;