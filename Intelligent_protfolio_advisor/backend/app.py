from flask import Flask, request, jsonify
import mysql.connector
from mysql.connector import pooling, Error

from flask_jwt_extended import (
    JWTManager, create_access_token,
    jwt_required, get_jwt_identity
)
from werkzeug.security import generate_password_hash, check_password_hash

from logic import calculate_portfolio, calculate_risk_level
from ml_model import predict_risk
from validators import validate_recommend_request
from flask_cors import CORS
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)
app.config["JWT_SECRET_KEY"] = "super-secret-key-change-this"
jwt = JWTManager(app)

# ------------------ DATABASE CONNECTION POOL ------------------
# Replace single connection with connection pool
db_pool = None

try:
    db_pool = mysql.connector.pooling.MySQLConnectionPool(
        pool_name="portfolio_pool",
        pool_size=5,
        host="localhost",
        user="root",
        password="",
        database="portfolio_advisor",
        autocommit=True,
        pool_reset_session=True
    )
    print("✅ Database connection pool created successfully")
except Error as e:
    print(f"❌ Error creating connection pool: {e}")
    db_pool = None

def get_db_connection():
    """Get a fresh database connection from pool"""
    if db_pool:
        try:
            connection = db_pool.get_connection()
            return connection
        except Error as e:
            print(f"Error getting connection from pool: {e}")
            return None
    else:
        # Fallback to single connection if pool fails
        try:
            return mysql.connector.connect(
                host="localhost",
                user="root",
                password="",
                database="portfolio_advisor",
                autocommit=True
            )
        except Error as e:
            print(f"Error creating single connection: {e}")
            return None

def execute_query(query, params=None, fetch_one=False, fetch_all=False):
    """Helper function to execute queries safely"""
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        if not connection:
            return None
            
        cursor = connection.cursor(dictionary=True, buffered=True)
        cursor.execute(query, params or ())
        
        if fetch_one:
            result = cursor.fetchone()
        elif fetch_all:
            result = cursor.fetchall()
        else:
            result = cursor.rowcount
            
        connection.commit()
        return result
    except Error as e:
        print(f"Database error: {e}")
        if connection:
            connection.rollback()
        return None
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

# ------------------ BASIC ROUTES ------------------
@app.route("/")
def home():
    return jsonify({"message": "Intelligent Portfolio Advisor Backend Running"})

@app.route("/api/health")
def health():
    return jsonify({"status": "Backend running"}), 200

# ------------------ AUTH ROUTES ------------------
# UPDATED REGISTER ENDPOINT WITH DEFAULT ROLE 'user'
@app.route("/api/register", methods=["POST"])
def register():
    data = request.json

    # Check if user already exists
    existing_user = execute_query(
        "SELECT email FROM users WHERE email = %s",
        (data["email"],),
        fetch_one=True
    )
    
    if existing_user:
        return jsonify({
            "status": "error",
            "message": "Email already registered"
        }), 400

    password_hash = generate_password_hash(data["password"])
    
    # ✅ CHANGED: Added role field with default value 'user'
    result = execute_query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
        (data["name"], data["email"], password_hash, 'user')  # Default role is 'user'
    )
    
    if result is None:
        return jsonify({
            "status": "error",
            "message": "Database error"
        }), 500

    return jsonify({
        "status": "success",
        "message": "User registered successfully"
    })

@app.route("/api/login", methods=["POST"])
def login():
    data = request.json

    print("EMAIL RECEIVED:", data.get("email"))
    print("PASSWORD RECEIVED:", data.get("password"))

    user = execute_query(
        "SELECT user_id, name, email, password_hash, role FROM users WHERE email = %s",
        (data["email"],),
        fetch_one=True
    )

    print("USER FROM DB:", user)

    if user:
        print("HASH IN DB:", user.get("password_hash"))

    # If user not found OR hash missing
    if not user or not user["password_hash"]:
        return jsonify({
            "status": "error",
            "message": "Invalid credentials"
        }), 401

    # If password does not match
    if not check_password_hash(user["password_hash"], data["password"]):
        return jsonify({
            "status": "error",
            "message": "Invalid credentials"
        }), 401

    token = create_access_token(identity=str(user["user_id"]))

    return jsonify({
        "status": "success",
        "access_token": token,
        "role": user["role"],
        "name": user.get("name", "User")  # Add name to response
    })

@app.route("/api/profile", methods=["GET"])
@jwt_required()
def profile():
    user_id = get_jwt_identity()

    user = execute_query(
        "SELECT user_id, name, email, role FROM users WHERE user_id = %s",
        (user_id,),
        fetch_one=True
    )
    
    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found"
        }), 404

    return jsonify({
        "status": "success",
        "user": user
    })

# ------------------ PROTECTED RECOMMEND API ------------------
@app.route("/api/recommend", methods=["POST"])
@jwt_required()
def api_recommend():
    data = request.json

    # VALIDATION
    is_valid, error = validate_recommend_request(data)
    if not is_valid:
        return jsonify({
            "status": "error",
            "message": error
        }), 400

    user_id = get_jwt_identity()

    age = int(data["age"])
    income = float(data["income"])
    duration = int(data["duration"])
    goal = data["goal"]
    emergency_fund = data["emergency_fund"]
    investment_amount = float(data["investment_amount"])

    # ML Risk Prediction
    try:
        risk_level = predict_risk(age, income, duration, goal, emergency_fund)
    except Exception:
        risk_level = calculate_risk_level(
            age, income, duration, goal, emergency_fund
        )

    portfolio = calculate_portfolio(risk_level)

    # Calculate investment amounts
    stocks_amt = investment_amount * portfolio["stocks"] / 100
    bonds_amt = investment_amount * portfolio["bonds"] / 100
    mf_amt = investment_amount * portfolio["mutual_funds"] / 100

    # Check if portfolio already exists
    existing = execute_query(
        "SELECT portfolio_id FROM portfolio WHERE user_id = %s",
        (user_id,),
        fetch_one=True
    )
    
    if existing:
        # UPDATE
        execute_query(
            """
            UPDATE portfolio
            SET stocks_percent = %s,
                bonds_percent = %s,
                mutual_funds_percent = %s,
                stocks_amount = %s,
                bonds_amount = %s,
                mutual_funds_amount = %s
            WHERE user_id = %s
            """,
            (
                portfolio["stocks"],
                portfolio["bonds"],
                portfolio["mutual_funds"],
                stocks_amt,
                bonds_amt,
                mf_amt,
                user_id
            )
        )
    else:
        # INSERT
        execute_query(
            """
            INSERT INTO portfolio
            (user_id, stocks_percent, bonds_percent, mutual_funds_percent,
             stocks_amount, bonds_amount, mutual_funds_amount)
            VALUES (%s,%s,%s,%s,%s,%s,%s)
            """,
            (
                user_id,
                portfolio["stocks"],
                portfolio["bonds"],
                portfolio["mutual_funds"],
                stocks_amt,
                bonds_amt,
                mf_amt
            )
        )

    return jsonify({
        "status": "success",
        "risk_level": risk_level,
        "portfolio": portfolio,
        "amounts": {
            "stocks": stocks_amt,
            "bonds": bonds_amt,
            "mutual_funds": mf_amt
        }
    })

# ------------------ HISTORY API ------------------
@app.route("/api/portfolio-history", methods=["GET"])
@jwt_required()
def portfolio_history():
    user_id = get_jwt_identity()

    history = execute_query(
        "SELECT * FROM portfolio WHERE user_id=%s ORDER BY created_at DESC",
        (user_id,),
        fetch_all=True
    )
    
    if history is None:
        history = []  # Return empty array on error

    return jsonify(history)

@app.route("/api/admin/dashboard")
@jwt_required()
def admin_dashboard():
    user_id = get_jwt_identity()

    user = execute_query(
        "SELECT role FROM users WHERE user_id = %s",
        (user_id,),
        fetch_one=True
    )

    if not user or user["role"] != "admin":
        return jsonify({
            "status": "error",
            "message": "Admin access required"
        }), 403

    return jsonify({
        "status": "success",
        "message": "Welcome Admin"
    })


# ------------------ ADMIN ROUTES ------------------
@app.route("/api/admin/users", methods=["GET"])
@jwt_required()
def admin_get_users():
    """Get all users (admin only)"""
    user_id = get_jwt_identity()
    
    # Check if user is admin using execute_query
    current_user = execute_query(
        "SELECT role FROM users WHERE user_id = %s",
        (user_id,),
        fetch_one=True
    )
    
    if not current_user or current_user["role"] != "admin":
        return jsonify({
            "status": "error",
            "message": "Admin access required"
        }), 403
    
    # Get all users
    users = execute_query(
        "SELECT user_id, name, email, role, created_at FROM users ORDER BY created_at DESC",
        fetch_all=True
    )
    
    if users is None:
        return jsonify({"status": "error", "message": "Database error"}), 500
        
    return jsonify(users)

@app.route("/api/admin/portfolios", methods=["GET"])
@jwt_required()
def admin_get_portfolios():
    """Get all portfolios (admin only)"""
    user_id = get_jwt_identity()
    
    # Check if user is admin
    current_user = execute_query(
        "SELECT role FROM users WHERE user_id = %s",
        (user_id,),
        fetch_one=True
    )
    
    if not current_user or current_user["role"] != "admin":
        return jsonify({
            "status": "error",
            "message": "Admin access required"
        }), 403
    
    # Get all portfolios with user info
    portfolios = execute_query("""
        SELECT 
            p.portfolio_id,
            p.user_id,
            u.name as user_name,
            u.email,
            p.stocks_percent,
            p.bonds_percent,
            p.mutual_funds_percent,
            p.stocks_amount,
            p.bonds_amount,
            p.mutual_funds_amount,
            p.created_at
        FROM portfolio p
        JOIN users u ON p.user_id = u.user_id
        ORDER BY p.created_at DESC
    """, fetch_all=True)
    
    if portfolios is None:
        return jsonify({"status": "error", "message": "Database error"}), 500
        
    return jsonify(portfolios)

@app.route("/api/admin/analytics", methods=["GET"])
@jwt_required()
def admin_get_analytics():
    """Get system analytics (admin only)"""
    user_id = get_jwt_identity()
    
    # Check if user is admin
    current_user = execute_query(
        "SELECT role FROM users WHERE user_id = %s",
        (user_id,),
        fetch_one=True
    )
    
    if not current_user or current_user["role"] != "admin":
        return jsonify({
            "status": "error",
            "message": "Admin access required"
        }), 403
    
    # Get user count
    user_count_result = execute_query(
        "SELECT COUNT(*) as count FROM users",
        fetch_one=True
    )
    user_count = user_count_result["count"] if user_count_result else 0
    
    # Get portfolio count
    portfolio_count_result = execute_query(
        "SELECT COUNT(*) as count FROM portfolio",
        fetch_one=True
    )
    portfolio_count = portfolio_count_result["count"] if portfolio_count_result else 0
    
    # Get total investments
    total_investment_result = execute_query("""
        SELECT 
            SUM(stocks_amount + bonds_amount + mutual_funds_amount) as total_investment
        FROM portfolio
    """, fetch_one=True)
    total_investment = total_investment_result["total_investment"] if total_investment_result else 0
    
    # Get user growth (last 7 days)
    user_growth = execute_query("""
        SELECT 
            DATE(created_at) as date,
            COUNT(*) as new_users
        FROM users 
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        GROUP BY DATE(created_at)
        ORDER BY date
    """, fetch_all=True) or []
    
    # Get risk level distribution
    risk_distribution = execute_query("""
        SELECT 
            CASE 
                WHEN stocks_percent >= 60 THEN 'High'
                WHEN stocks_percent >= 40 THEN 'Medium'
                ELSE 'Low'
            END as risk_level,
            COUNT(*) as count
        FROM portfolio
        GROUP BY risk_level
    """, fetch_all=True) or []
    
    # Get active users (users with portfolios)
    active_users_result = execute_query(
        "SELECT COUNT(DISTINCT user_id) as active_users FROM portfolio",
        fetch_one=True
    )
    active_users = active_users_result["active_users"] if active_users_result else 0
    
    analytics_data = {
        "user_count": user_count,
        "portfolio_count": portfolio_count,
        "total_investment": float(total_investment),
        "active_users": active_users,
        "user_growth": user_growth,
        "risk_distribution": risk_distribution,
        "average_portfolio_value": float(total_investment / portfolio_count if portfolio_count > 0 else 0)
    }
    
    return jsonify(analytics_data)

@app.route("/api/admin/user/<int:user_id>", methods=["GET"])
@jwt_required()
def admin_get_user_detail(user_id):
    """Get detailed user information (admin only)"""
    current_user_id = get_jwt_identity()
    
    # Check if current user is admin
    current_user = execute_query(
        "SELECT role FROM users WHERE user_id = %s",
        (current_user_id,),
        fetch_one=True
    )
    
    if not current_user or current_user["role"] != "admin":
        return jsonify({
            "status": "error",
            "message": "Admin access required"
        }), 403
    
    # Get user details
    user = execute_query("""
        SELECT 
            user_id, name, email, role, created_at
        FROM users 
        WHERE user_id = %s
    """, (user_id,), fetch_one=True)
    
    if not user:
        return jsonify({"status": "error", "message": "User not found"}), 404
    
    # Get user's portfolios
    user_portfolios = execute_query("""
        SELECT * FROM portfolio 
        WHERE user_id = %s 
        ORDER BY created_at DESC
    """, (user_id,), fetch_all=True) or []
    
    # Get user statistics
    user_stats = execute_query("""
        SELECT 
            COUNT(*) as portfolio_count,
            SUM(stocks_amount + bonds_amount + mutual_funds_amount) as total_investment
        FROM portfolio 
        WHERE user_id = %s
    """, (user_id,), fetch_one=True) or {"portfolio_count": 0, "total_investment": 0}
    
    return jsonify({
        "status": "success",
        "user": user,
        "portfolios": user_portfolios,
        "stats": user_stats
    })

# ------------------ RUN ------------------
if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)