// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, LogIn, ArrowRight, BarChart3 } from "lucide-react";
import axios from "axios";
import "../styles/theme.css";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post("http://127.0.0.1:5000/api/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.role);
      
      if (res.data.name) {
        localStorage.setItem("userName", res.data.name);
      }

      setMessage("Login successful! Redirecting...");

      setTimeout(() => {
        if (res.data.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      }, 1000);
    } catch (err) {
      console.error("Login error:", err);
      if (err.response?.status === 401) {
        setMessage("Invalid email or password");
      } else if (err.request) {
        setMessage("Unable to connect to server");
      } else {
        setMessage("An error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      {/* Professional Navbar */}
      <nav className="login-navbar">
        <div className="login-navbar-container">
          <Link to="/" className="login-navbar-brand">
            <div className="login-brand-logo">
              <BarChart3 size={24} strokeWidth={2} />
            </div>
            <div className="login-brand-text">
              <span className="login-brand-name">PortfolioAI</span>
              <span className="login-brand-tagline">Intelligent Investing</span>
            </div>
          </Link>
          
          <div className="login-nav-links">
            <Link to="/about" className="login-nav-link">About</Link>
            <Link to="/features" className="login-nav-link">Features</Link>
            <Link to="/pricing" className="login-nav-link">Pricing</Link>
            <Link to="/contact" className="login-nav-link">Contact</Link>
          </div>
        </div>
      </nav>

      {/* Login Content */}
      <div className="login-content">
        <div className="login-container-modern">
          <div className="login-header-modern">
            <h2>Welcome back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleLogin} className="login-form-modern">
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="input-group">
                <Mail className="input-icon" size={18} />
                <input
                  type="email"
                  className="form-input"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-group">
                <Lock className="input-icon" size={18} />
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="forgot-password">
                <Link to="/forgot-password">Forgot password?</Link>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary login-button-modern"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Sign in
                </>
              )}
            </button>

            {message && (
              <div className={`message ${message.includes("successful") ? "success" : "error"}`}>
                {message}
              </div>
            )}

            <div className="login-footer-modern">
              <span className="text-secondary">Don't have an account?</span>
              <Link to="/register" className="register-link-modern">
                Create account
                <ArrowRight size={16} />
              </Link>
            </div>
          </form>

          
        
        </div>
      </div>

      {/* Simple Footer */}
      <div className="login-footer-simple">
        <p>© 2024 PortfolioAI. All rights reserved.</p>
        <div className="footer-links">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/security">Security</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;