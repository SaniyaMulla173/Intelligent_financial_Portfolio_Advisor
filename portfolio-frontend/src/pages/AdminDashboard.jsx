// src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [error, setError] = useState("");

  // Check if user is admin
  const userRole = localStorage.getItem("role");
  
  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      
      // Fetch all data
      const [usersRes, portfoliosRes, analyticsRes] = await Promise.all([
        axios.get("http://127.0.0.1:5000/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get("http://127.0.0.1:5000/api/admin/portfolios", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get("http://127.0.0.1:5000/api/admin/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      console.log("Users data:", usersRes.data);
      console.log("Portfolios data:", portfoliosRes.data);
      console.log("Analytics data:", analyticsRes.data);

      setUsers(usersRes.data);
      setPortfolios(portfoliosRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error("Error fetching admin data:", err);
      if (err.response?.status === 403) {
        setError("Access denied. Admin privileges required.");
      } else {
        setError("Failed to load admin data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Debug function
  const debugAPI = async () => {
    const token = localStorage.getItem("token");
    console.log("Current token:", token);
    
    try {
      const response = await axios.get("http://127.0.0.1:5000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("API Response:", response.data);
    } catch (err) {
      console.error("API Error:", err.response?.data || err.message);
    }
  };

  if (loading) {
    return (
      <div className="loading-admin">
        <div className="spinner"></div>
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>System Analytics & User Management</p>
        
        <button 
          onClick={debugAPI}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            padding: '5px 10px',
            background: '#666',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Debug API
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchAdminData} style={{marginLeft: '10px'}}>
            Retry
          </button>
        </div>
      )}

      <div className="admin-tabs">
        <button 
          className={activeTab === "overview" ? "active" : ""}
          onClick={() => setActiveTab("overview")}
        >
          📊 Overview
        </button>
        <button 
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          👥 Users ({users.length})
        </button>
        <button 
          className={activeTab === "portfolios" ? "active" : ""}
          onClick={() => setActiveTab("portfolios")}
        >
          💼 Portfolios ({portfolios.length})
        </button>
        <button 
          className={activeTab === "analytics" ? "active" : ""}
          onClick={() => setActiveTab("analytics")}
        >
          📈 Analytics
        </button>
      </div>

      <div className="admin-content">
        {activeTab === "overview" && (
          <div className="overview-tab">
            <h2>System Overview</h2>
            {analytics ? (
              <div className="overview-grid">
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                      <div className="stat-value">{analytics.user_count}</div>
                      <div className="stat-label">Total Users</div>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon">💼</div>
                    <div className="stat-content">
                      <div className="stat-value">{analytics.portfolio_count}</div>
                      <div className="stat-label">Portfolios</div>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-content">
                      <div className="stat-value">
                        ${(analytics.total_investment || 0).toLocaleString()}
                      </div>
                      <div className="stat-label">Total Investment</div>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon">📈</div>
                    <div className="stat-content">
                      <div className="stat-value">{analytics.active_users}</div>
                      <div className="stat-label">Active Users</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p>No analytics data available</p>
            )}
          </div>
        )}

        {activeTab === "users" && (
          <div className="users-tab">
            <div className="users-header">
              <h2>User Management ({users.length} users)</h2>
            </div>

            <div className="admin-card">
              {users.length > 0 ? (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.user_id}>
                        <td>{user.user_id}</td>
                        <td>{user.name || "N/A"}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`role-badge role-${user.role}`}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="no-results">
                  No users found in the system
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "portfolios" && (
          <div className="portfolios-tab">
            <div className="portfolios-header">
              <h2>Portfolio Management ({portfolios.length} portfolios)</h2>
            </div>

            <div className="admin-card">
              {portfolios.length > 0 ? (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>User</th>
                      <th>Stocks</th>
                      <th>Bonds</th>
                      <th>Mutual Funds</th>
                      <th>Total</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolios.map(portfolio => {
                      const total = (
                        (parseFloat(portfolio.stocks_amount) || 0) +
                        (parseFloat(portfolio.bonds_amount) || 0) +
                        (parseFloat(portfolio.mutual_funds_amount) || 0)
                      );
                      
                      return (
                        <tr key={portfolio.portfolio_id}>
                          <td>{portfolio.portfolio_id}</td>
                          <td>
                            <div className="user-cell">
                              <div className="user-name">{portfolio.user_name}</div>
                              <div className="user-email">{portfolio.email}</div>
                            </div>
                          </td>
                          <td>
                            {portfolio.stocks_percent}%<br />
                            <small>${(portfolio.stocks_amount || 0).toLocaleString()}</small>
                          </td>
                          <td>
                            {portfolio.bonds_percent}%<br />
                            <small>${(portfolio.bonds_amount || 0).toLocaleString()}</small>
                          </td>
                          <td>
                            {portfolio.mutual_funds_percent}%<br />
                            <small>${(portfolio.mutual_funds_amount || 0).toLocaleString()}</small>
                          </td>
                          <td>
                            <strong>${total.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}</strong>
                          </td>
                          <td>
                            {new Date(portfolio.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="no-results">
                  No portfolios found in the system
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="analytics-tab">
            <h2>System Analytics</h2>
            {analytics ? (
              <div className="analytics-grid">
                <div className="admin-card">
                  <h3>Risk Level Distribution</h3>
                  <div className="risk-distribution">
                    {analytics.risk_distribution && analytics.risk_distribution.length > 0 ? (
                      analytics.risk_distribution.map((risk, index) => (
                        <div key={index} className="risk-item">
                          <span className={`risk-dot risk-${risk.risk_level.toLowerCase()}`}></span>
                          <span>{risk.risk_level}: {risk.count}</span>
                        </div>
                      ))
                    ) : (
                      <p>No risk distribution data available</p>
                    )}
                  </div>
                </div>
                
                <div className="admin-card">
                  <h3>Average Portfolio Value</h3>
                  <p className="highlight">
                    ${(analytics.average_portfolio_value || 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </p>
                </div>
                
                <div className="admin-card">
                  <h3>User Growth (Last 7 Days)</h3>
                  {analytics.user_growth && analytics.user_growth.length > 0 ? (
                    <ul>
                      {analytics.user_growth.map((growth, index) => (
                        <li key={index}>
                          {growth.date}: {growth.new_users} new user(s)
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No user growth data available</p>
                  )}
                </div>
              </div>
            ) : (
              <p>No analytics data available</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;