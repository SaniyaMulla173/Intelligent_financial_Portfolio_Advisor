// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from "recharts";
import "./Dashboard.css";

function Dashboard() {
  const [portfolioData, setPortfolioData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Form state with default values for testing
  const [formData, setFormData] = useState({
    age: "",
    income: "",
    duration: "",
    goal: "growth",
    emergency_fund: "yes",
    investment_amount: ""
  });

  // Fetch user profile on component mount
  useEffect(() => {
    fetchUserProfile();
    fetchPortfolioHistory();
  }, []);

  // Fetch user profile from backend
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get("http://127.0.0.1:5000/api/profile", {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      
      if (res.data.status === "success") {
        setUserProfile(res.data.user);
        localStorage.setItem("userName", res.data.user.name);
      }
    } catch (err) {
      console.error("Failed to fetch profile:", err);
      if (err.response?.status === 401) {
        // Token expired, redirect to login
        localStorage.clear();
        window.location.href = "/login";
      }
    }
  };

  // Fetch portfolio history
  const fetchPortfolioHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://127.0.0.1:5000/api/portfolio-history", {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "age" || name === "duration" || name === "income" || name === "investment_amount" 
        ? (value === "" ? "" : parseFloat(value)) 
        : value
    }));
    setError(""); // Clear error on input change
  };

  // Validate form data
  const validateForm = () => {
    const { age, income, duration, investment_amount } = formData;
    
    if (!age || age < 18 || age > 100) {
      setError("Please enter a valid age (18-100)");
      return false;
    }
    if (!income || income <= 0) {
      setError("Please enter a valid annual income");
      return false;
    }
    if (!duration || duration <= 0) {
      setError("Please enter a valid investment duration");
      return false;
    }
    if (!investment_amount || investment_amount < 100) {
      setError("Minimum investment amount is $100");
      return false;
    }
    return true;
  };

  // MAIN FUNCTION: Get recommendation from backend
  const getRecommendation = async (e) => {
    if (e) e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError("");
    setSuccess("");
    
    const token = localStorage.getItem("token");
    
    if (!token) {
      setError("No authentication token found. Please login again.");
      setLoading(false);
      return;
    }

    try {
      console.log("Sending request to /api/recommend with data:", formData);
      
      const response = await axios.post(
        "http://127.0.0.1:5000/api/recommend",
        {
          age: parseInt(formData.age),
          income: parseFloat(formData.income),
          duration: parseInt(formData.duration),
          goal: formData.goal,
          emergency_fund: formData.emergency_fund,
          investment_amount: parseFloat(formData.investment_amount)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      console.log("Response from backend:", response.data);
      
      if (response.data.status === "success") {
        setPortfolioData(response.data);
        setSuccess("Portfolio recommendation generated successfully!");
        
        // Refresh history after new recommendation
        setTimeout(() => {
          fetchPortfolioHistory();
        }, 1000);
      } else {
        setError(response.data.message || "Failed to get recommendation");
      }
    } catch (err) {
      console.error("Error getting recommendation:", err);
      
      // Detailed error handling
      if (err.response) {
        // Server responded with error status
        console.error("Error response:", err.response.data);
        console.error("Error status:", err.response.status);
        
        if (err.response.status === 401) {
          setError("Session expired. Please login again.");
          localStorage.clear();
          setTimeout(() => {
            window.location.href = "/login";
          }, 2000);
        } else if (err.response.status === 400) {
          setError(err.response.data.message || "Invalid input data");
        } else if (err.response.status === 403) {
          setError("Access denied. Please check your permissions.");
        } else {
          setError(`Server error: ${err.response.data.message || "Please try again"}`);
        }
      } else if (err.request) {
        // Request made but no response
        setError("No response from server. Make sure Flask backend is running on port 5000.");
      } else {
        // Other errors
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const portfolioChartData = portfolioData ? [
    { 
      name: "Stocks", 
      value: portfolioData.portfolio?.stocks || 0, 
      amount: portfolioData.amounts?.stocks || 0,
      color: "#0088FE" 
    },
    { 
      name: "Bonds", 
      value: portfolioData.portfolio?.bonds || 0, 
      amount: portfolioData.amounts?.bonds || 0,
      color: "#00C49F" 
    },
    { 
      name: "Mutual Funds", 
      value: portfolioData.portfolio?.mutual_funds || 0, 
      amount: portfolioData.amounts?.mutual_funds || 0,
      color: "#FFBB28" 
    },
  ] : [];

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28"];

  // Risk level styling
  const getRiskLevelColor = (level) => {
    if (!level) return "#9E9E9E";
    const risk = level.toLowerCase();
    switch(risk) {
      case "low": return "#4CAF50";
      case "medium": return "#FF9800";
      case "high": return "#F44336";
      default: return "#9E9E9E";
    }
  };

  // Load sample data for testing
  const loadSampleData = () => {
    setFormData({
      age: 30,
      income: 75000,
      duration: 10,
      goal: "retirement",
      emergency_fund: "yes",
      investment_amount: 50000
    });
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Portfolio Dashboard</h1>
        <p>Intelligent investment recommendations powered by AI</p>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      <div className="dashboard-container">
        {/* Left Panel - Input Form */}
        <div className="left-panel">
          <div className="card input-form">
            <h2>Investment Parameters</h2>
            
            <form onSubmit={getRecommendation}>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="Enter your age"
                  min="18"
                  max="100"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Annual Income ($)</label>
                <input
                  type="number"
                  name="income"
                  value={formData.income}
                  onChange={handleInputChange}
                  placeholder="Enter annual income"
                  min="0"
                  step="1000"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Investment Duration (Years)</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  placeholder="Investment duration"
                  min="1"
                  max="50"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Investment Goal</label>
                <select 
                  name="goal" 
                  value={formData.goal} 
                  onChange={handleInputChange}
                  disabled={loading}
                >
                  <option value="growth">Growth</option>
                  <option value="retirement">Retirement</option>
                  <option value="savings">Savings</option>
                  <option value="education">Education</option>
                  <option value="house">House Purchase</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Emergency Fund?</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="emergency_fund"
                      value="yes"
                      checked={formData.emergency_fund === "yes"}
                      onChange={handleInputChange}
                      disabled={loading}
                    />
                    Yes
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="emergency_fund"
                      value="no"
                      checked={formData.emergency_fund === "no"}
                      onChange={handleInputChange}
                      disabled={loading}
                    />
                    No
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Investment Amount ($)</label>
                <input
                  type="number"
                  name="investment_amount"
                  value={formData.investment_amount}
                  onChange={handleInputChange}
                  placeholder="Amount to invest"
                  min="100"
                  step="100"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-buttons">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="recommend-btn"
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Analyzing...
                    </>
                  ) : "Generate Recommendation"}
                </button>
                
                <button 
                  type="button"
                  onClick={loadSampleData}
                  className="sample-btn"
                  disabled={loading}
                >
                  Load Sample Data
                </button>
              </div>
            </form>
          </div>

          {/* User Profile Card */}
          <div className="card user-profile">
            <h2>User Profile</h2>
            {userProfile ? (
              <div className="profile-info">
                <div className="profile-item">
                  <span className="label">Name:</span>
                  <span className="value">{userProfile.name}</span>
                </div>
                <div className="profile-item">
                  <span className="label">Email:</span>
                  <span className="value">{userProfile.email}</span>
                </div>
                <div className="profile-item">
                  <span className="label">Role:</span>
                  <span className={`value role ${userProfile.role}`}>
                    {userProfile.role}
                  </span>
                </div>
                <div className="profile-item">
                  <span className="label">User ID:</span>
                  <span className="value">{userProfile.user_id}</span>
                </div>
              </div>
            ) : (
              <div className="loading-profile">Loading profile...</div>
            )}
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="right-panel">
          {portfolioData ? (
            <>
              {/* Risk Level Card */}
              <div className="card risk-card">
                <h2>Risk Analysis</h2>
                <div className="risk-display">
                  <div 
                    className="risk-level" 
                    style={{ backgroundColor: getRiskLevelColor(portfolioData.risk_level) }}
                  >
                    {portfolioData.risk_level?.toUpperCase() || "MODERATE"} RISK
                  </div>
                  <p className="risk-description">
                    Based on your profile (Age: {formData.age}, Income: ${formData.income.toLocaleString()}, 
                    Duration: {formData.duration} years), our AI recommends a {portfolioData.risk_level?.toLowerCase() || "moderate"} risk portfolio.
                  </p>
                </div>
              </div>

              {/* Portfolio Allocation Card */}
              <div className="card portfolio-card">
                <h2>Recommended Portfolio Allocation</h2>
                <div className="portfolio-summary">
                  <div className="summary-item">
                    <span className="summary-label">Total Investment:</span>
                    <span className="summary-value">
                      ${formData.investment_amount?.toLocaleString() || "0"}
                    </span>
                  </div>
                </div>

                <div className="allocation-grid">
                  {portfolioChartData.map((item, index) => (
                    <div key={item.name} className="allocation-item">
                      <div className="allocation-header">
                        <div 
                          className="color-indicator" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="asset-name">{item.name}</span>
                      </div>
                      <div className="allocation-details">
                        <div className="percentage">{item.value}%</div>
                        <div className="amount">${item.amount?.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}</div>
                      </div>
                      <div className="allocation-bar">
                        <div 
                          className="bar-fill"
                          style={{ 
                            width: `${item.value}%`,
                            backgroundColor: COLORS[index % COLORS.length]
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Charts */}
                <div className="charts-container">
                  <div className="chart-wrapper">
                    <h3>Portfolio Distribution (%)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={portfolioChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {portfolioChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => [`${value}%`, "Allocation"]}
                          labelFormatter={(name) => `${name}`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-wrapper">
                    <h3>Investment Amount ($)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={portfolioChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value) => [`$${value?.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}`, "Amount"]}
                        />
                        <Legend />
                        <Bar 
                          dataKey="amount" 
                          name="Investment ($)" 
                          fill="#8884d8"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* History Card */}
              {history.length > 0 && (
                <div className="card history-card">
                  <h2>Portfolio History</h2>
                  <div className="history-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Stocks</th>
                          <th>Bonds</th>
                          <th>Mutual Funds</th>
                          <th>Total Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.slice(0, 5).map((record, index) => (
                          <tr key={index}>
                            <td>
                              {record.created_at ? 
                                new Date(record.created_at).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                }) : 
                                'N/A'
                              }
                            </td>
                            <td>{record.stocks_percent}%</td>
                            <td>{record.bonds_percent}%</td>
                            <td>{record.mutual_funds_percent}%</td>
                            <td>
                              ${(
                                (parseFloat(record.stocks_amount) || 0) + 
                                (parseFloat(record.bonds_amount) || 0) + 
                                (parseFloat(record.mutual_funds_amount) || 0)
                              ).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {history.length > 5 && (
                      <div className="history-footer">
                        Showing latest 5 of {history.length} records
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="card empty-state">
              <div className="empty-icon">📊</div>
              <h2>Ready for Your Portfolio Analysis</h2>
              <p>Fill in your investment parameters and click "Generate Recommendation" to get your AI-powered portfolio allocation.</p>
              <div className="empty-tips">
                <h4>How it works:</h4>
                <ul>
                  <li>Our AI analyzes your age, income, goals, and risk tolerance</li>
                  <li>Calculates optimal asset allocation (Stocks, Bonds, Mutual Funds)</li>
                  <li>Provides personalized investment strategy</li>
                  <li>Tracks your portfolio history over time</li>
                </ul>
                <button 
                  onClick={loadSampleData}
                  className="sample-btn"
                >
                  Try with Sample Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;