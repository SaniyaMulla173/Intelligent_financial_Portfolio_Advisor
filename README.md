# Intelligent Financial Portfolio Advisor

## Overview
The Intelligent Financial Portfolio Advisor is a full-stack web application that provides personalized investment recommendations based on a user's financial profile. The system utilizes a Logistic Regression machine learning model to predict the user's risk level and generate an appropriate portfolio allocation across different asset classes.

The system analyzes user inputs such as age, income, investment amount, financial goals, investment duration, and emergency fund status to generate suitable investment recommendations across different asset classes.

## Features

- User risk profile assessment
- Portfolio recommendation based on risk level
- Machine Learning-based risk prediction using Logistic Regression
- Automated portfolio allocation based on predicted risk level
- Allocation across Stocks, Bonds, and Mutual Funds
- User-friendly web interface
- Backend API for portfolio generation
- Input validation and error handling
- Database integration for storing portfolio data

## Technology Stack

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript

### Backend
- Flask (Python)

### Database
- MySQL

### Libraries
- Pandas
- NumPy
- Scikit-learn

### Model Used
- Logistic Regression

## System Architecture

1. User enters financial information.
2. Backend validates user inputs.
3. A Logistic Regression model predicts the user's risk category (Low, Medium, or High).
4. Portfolio allocation is generated.
5. Results are displayed to the user and stored in the database.

## Project Structure

```text
Intelligent_Financial_Portfolio_Advisor/
│
├── backend/
│   ├── app.py
│   ├── logic.py
│   ├── validators.py
│   ├── ml_model.py
│   └── requirements.txt
│
├── portfolio-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── database/
    └── schema.sql
```

## Installation

### Clone Repository

```bash
git clone https://github.com/SaniyaMulla173/Intelligent_financial_Portfolio_Advisor.git
cd Intelligent_financial_Portfolio_Advisor
```

### Backend Setup

```bash
pip install -r requirements.txt
python app.py
```

### Frontend Setup

```bash
cd portfolio-frontend
npm install
npm start
```

## Database Configuration

1. Create a MySQL database.
2. Import the database schema.
3. Update database credentials in the backend configuration file.

## Sample Input

| Parameter | Example |
|------------|----------|
| Age | 25 |
| Income | 50000 |
| Investment Amount | 100000 |
| Duration | 5 Years |
| Goal | Wealth Creation |
| Emergency Fund | Yes |

## Sample Output

| Asset Class | Allocation |
|-------------|------------|
| Stocks | 60% |
| Bonds | 20% |
| Mutual Funds | 20% |

## Future Enhancements

- Real-time stock market integration
- Advanced machine learning models
- Portfolio performance tracking
- User authentication and authorization
- Personalized financial insights
- Interactive investment dashboard

## Screenshots

### Home Page
![Home Page](Homepage.png)

### Portfolio Recommendation
![Portfolio Recommendation](Recommendation.png)

### Admin Dashboard
![Admin Dashboard](Admindashboard.png)

## Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web development
- Machine Learning model development using Logistic Regression
- Data preprocessing and model integration
- React and Flask integration
- REST API development
- Database design using MySQL
- Data validation techniques
- Machine learning integration
- Git and GitHub version control

## Author

**Saniya Mulla**

MCA Student | Python Developer | Data Analytics Enthusiast

GitHub: https://github.com/SaniyaMulla173

LinkedIn: https://www.linkedin.com/in/saniya-mulla26
