# logic.py
def calculate_portfolio(risk_level):
    if risk_level == "low":
        return {"stocks": 20, "bonds": 50, "mutual_funds": 30}
    elif risk_level == "medium":
        return {"stocks": 40, "bonds": 30, "mutual_funds": 30}
    else:
        return {"stocks": 60, "bonds": 20, "mutual_funds": 20}


def calculate_risk_level(age, income, duration, goal, emergency_fund):
    score = 0

    if age <= 30:
        score += 30
    elif age <= 45:
        score += 20
    else:
        score += 10

    if income >= 50000:
        score += 30
    elif income >= 25000:
        score += 20
    else:
        score += 10

    if duration >= 7:
        score += 30
    elif duration >= 3:
        score += 20
    else:
        score += 10

    # Update goal scoring to match frontend values
    if goal in ["wealth", "growth"]:  # Added "growth"
        score += 30
    elif goal in ["retirement", "savings", "education"]:  # Added more goals
        score += 20
    else:
        score += 10

    if emergency_fund == "yes":
        score += 20
    else:
        score += 10

    if score >= 100:
        return "high"
    elif score >= 60:
        return "medium"
    else:
        return "low"