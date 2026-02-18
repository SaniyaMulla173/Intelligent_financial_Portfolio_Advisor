// src/utils/roleCheck.js

/**
 * Get the current user's role from localStorage
 * @returns {string} - 'admin', 'user', or 'guest'
 */
export const getUserRole = () => {
  return localStorage.getItem("role") || "guest";
};

/**
 * Check if the current user is an admin
 * @returns {boolean}
 */
export const isAdmin = () => {
  return getUserRole() === "admin";
};

/**
 * Check if the current user is logged in
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

/**
 * Check if the current user is a regular user
 * @returns {boolean}
 */
export const isUser = () => {
  return getUserRole() === "user";
};

/**
 * Require admin access - redirects if not admin
 * @param {Function} navigate - useNavigate hook
 * @returns {boolean}
 */
export const requireAdmin = (navigate) => {
  if (!isAdmin()) {
    navigate("/dashboard");
    return false;
  }
  return true;
};

/**
 * Require authentication - redirects if not logged in
 * @param {Function} navigate - useNavigate hook
 * @returns {boolean}
 */
export const requireAuth = (navigate) => {
  if (!isAuthenticated()) {
    navigate("/login");
    return false;
  }
  return true;
};

/**
 * Get user display name
 * @returns {string}
 */
export const getUserName = () => {
  return localStorage.getItem("userName") || "User";
};

/**
 * Get user token
 * @returns {string|null}
 */
export const getToken = () => {
  return localStorage.getItem("token");
};

/**
 * Clear user session (logout)
 */
export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
};