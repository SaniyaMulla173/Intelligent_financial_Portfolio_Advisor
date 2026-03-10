// src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { 
  Users, 
  Briefcase, 
  DollarSign, 
  Activity,
  TrendingUp,
  TrendingDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      
      // Fetch all data from your backend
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

      // Store the data in state
      setUsers(usersRes.data);
      setPortfolios(portfoliosRes.data);
      setAnalytics(analyticsRes.data);

      console.log("Users from database:", usersRes.data);
      console.log("Portfolios from database:", portfoliosRes.data);
      console.log("Analytics from database:", analyticsRes.data);

    } catch (err) {
      console.error("Error fetching admin data:", err);
      setError("Failed to load admin data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ========== CALCULATE ALL YOUR DASHBOARD NUMBERS HERE ==========
  
  // 1. Total Users -直接从数据库
  const totalUsers = users?.length || 0;

  // 2. Total Portfolios -直接从数据库
  const totalPortfolios = portfolios?.length || 0;

  // 3. Total Investment - 计算所有投资总额
  const totalInvestment = portfolios?.reduce((sum, p) => {
    const stocks = parseFloat(p.stocks_amount) || 0;
    const bonds = parseFloat(p.bonds_amount) || 0;
    const mf = parseFloat(p.mutual_funds_amount) || 0;
    return sum + stocks + bonds + mf;
  }, 0) || 0;

  // 4. Active Users - 有投资组合的用户数量
  const activeUsers = new Set(portfolios?.map(p => p.user_id)).size || 0;

  // 5. Average Portfolio Value - 平均投资额
  const avgPortfolioValue = totalPortfolios > 0 ? totalInvestment / totalPortfolios : 0;

  // 6. User Growth - 本周新增用户 (从analytics获取)
  const userGrowth = analytics?.user_growth?.reduce((sum, day) => sum + day.new_users, 0) || 0;

  // 7. Risk Distribution - 风险分布
  const riskDistribution = analytics?.risk_distribution || [];

  // 8. Recent Portfolios - 最新的4个投资组合
  const recentPortfolios = portfolios
    ?.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4)
    .map(p => ({
      id: p.portfolio_id,
      userName: p.user_name || 'Unknown',
      email: p.email || 'No email',
      date: p.created_at ? new Date(p.created_at).toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: '2-digit' 
      }) : 'N/A',
      amount: (parseFloat(p.stocks_amount) || 0) + 
              (parseFloat(p.bonds_amount) || 0) + 
              (parseFloat(p.mutual_funds_amount) || 0),
      type: p.stocks_percent >= 60 ? 'High Risk' : 
            p.stocks_percent >= 40 ? 'Medium Risk' : 'Low Risk'
    })) || [];

  // 9. Months for charts
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  if (loading) {
    return (
      <div className="loading-admin">
        <div className="spinner"></div>
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-modern">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">Portfolio Advisor Analytics</p>
        </div>
      </div>

    

      {/* KPI Cards Grid - Shows REAL data from your database */}
      <div className="kpi-grid">
        {/* Total Users Card */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Users</span>
            <Users size={18} className="kpi-icon" />
          </div>
          <div className="kpi-value">{totalUsers}</div>
          <div className="kpi-change positive">
            <ArrowUp size={14} />
            <span>+{userGrowth} this week</span>
          </div>
        </div>

        {/* Total Portfolios Card */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Portfolios</span>
            <Briefcase size={18} className="kpi-icon" />
          </div>
          <div className="kpi-value">{totalPortfolios}</div>
          <div className="kpi-change positive">
            <ArrowUp size={14} />
            <span>Active Investments</span>
          </div>
        </div>

        {/* Total Investment Card */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Investment</span>
            <DollarSign size={18} className="kpi-icon" />
          </div>
          <div className="kpi-value">
            ${totalInvestment.toLocaleString()}
          </div>
          <div className="kpi-change positive">
            <ArrowUp size={14} />
            <span>Avg: ${Math.round(avgPortfolioValue).toLocaleString()}</span>
          </div>
        </div>

        {/* Active Users Card */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Users</span>
            <Activity size={18} className="kpi-icon" />
          </div>
          <div className="kpi-value">{activeUsers}</div>
          <div className="kpi-change positive">
            <ArrowUp size={14} />
            <span>{((activeUsers / (totalUsers || 1)) * 100).toFixed(1)}% active</span>
          </div>
        </div>
      </div>

      {/* Secondary Stats Row */}
      <div className="secondary-kpi-row">
        <div className="kpi-mini-card">
          <span className="mini-label">{totalPortfolios} Total Portfolios</span>
          <TrendingUp size={14} className="positive-icon" />
        </div>
        <div className="kpi-mini-card">
          <span className="mini-label">{totalUsers} Registered Users</span>
          <TrendingUp size={14} className="positive-icon" />
        </div>
        <div className="kpi-mini-card">
          <span className="mini-label">${Math.round(avgPortfolioValue).toLocaleString()} Avg</span>
          <TrendingUp size={14} className="positive-icon" />
        </div>
      </div>

      {/* Risk Distribution Section */}
      <div className="chart-card" style={{ marginBottom: '30px' }}>
        <div className="chart-header">
          <h3>Risk Distribution</h3>
        </div>
        <div className="distribution-chart">
          {riskDistribution.length > 0 ? (
            riskDistribution.map((risk, index) => (
              <div key={index} className="distribution-item">
                <span className="risk-label">{risk.risk_level}</span>
                <div className="progress-bar">
                  <div 
                    className={`progress-fill ${risk.risk_level.toLowerCase()}`}
                    style={{ width: `${(risk.count / totalPortfolios) * 100}%` }}
                  ></div>
                </div>
                <span className="risk-count">{risk.count}</span>
              </div>
            ))
          ) : (
            <p className="no-data">No risk data available</p>
          )}
        </div>
      </div>

      {/* Recent Portfolios Section */}
      <div className="recent-section">
        <div className="section-header">
          <h3>Recent Portfolios</h3>
          <span className="section-count">Last {recentPortfolios.length} of {totalPortfolios}</span>
        </div>
        <div className="recent-list">
          {recentPortfolios.map((item) => (
            <div key={item.id} className="recent-item">
              <div className="recent-info">
                <span className="recent-name">{item.userName}</span>
                <span className="recent-email">{item.email}</span>
              </div>
              <div className="recent-meta">
                <span className="recent-date">{item.date}</span>
                <span className="recent-amount">${item.amount.toLocaleString()}</span>
                <span className={`recent-type ${item.type.toLowerCase().replace(' ', '-')}`}>
                  {item.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="table-section">
        <div className="section-header">
          <h3>Recent Users</h3>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Portfolios</th>
              </tr>
            </thead>
            <tbody>
              {users.slice(0, 5).map(user => {
                const userPortfolios = portfolios.filter(p => p.user_id === user.user_id).length;
                return (
                  <tr key={user.user_id}>
                    <td>{user.name || 'N/A'}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>{userPortfolios}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;