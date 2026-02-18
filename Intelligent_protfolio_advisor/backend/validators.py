def validate_recommend_request(data):
    required_fields = [
    "age",
    "income",
    "duration",
    "goal",
    "emergency_fund",
    "investment_amount"
    ]

    # 1️⃣ Required fields check
    for field in required_fields:
        if field not in data:
            return False, f"Missing field: {field}"

    # 2️⃣ Type validation
    try:
        age = int(data["age"])
        income = float(data["income"])
        duration = int(data["duration"])
        investment_amount = float(data["investment_amount"])
    except ValueError:
        return False, "Invalid data type provided"

    # 3️⃣ Range validation

    if age < 18 or age > 65:
        return False, "Age must be between 18 and 65"

    if income <= 0:
        return False, "Income must be greater than zero"

    if duration < 1 or duration > 40:
        return False, "Investment duration must be between 1 and 40 years"

    if investment_amount < 1000:
        return False, "Minimum investment amount is ₹1000"

    # 4️⃣ Enum validation
    allowed_goals = ["wealth", "retirement", "savings"]
    if data["goal"] not in allowed_goals:
        return False, f"Goal must be one of {allowed_goals}"

    allowed_emergency = ["yes", "no"]
    if data["emergency_fund"] not in allowed_emergency:
        return False, "Emergency fund must be 'yes' or 'no'"

    # 5️⃣ Logical validation (ADVANCED)
    if income < 20000 and investment_amount > income * 0.5:
        return False, "Investment amount too high for income level"

    if data["emergency_fund"] == "no" and investment_amount > income * 0.3:
        return False, "High investment without emergency fund is risky"

    return True, None
