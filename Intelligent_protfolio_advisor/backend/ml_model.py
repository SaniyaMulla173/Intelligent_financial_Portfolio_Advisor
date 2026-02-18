import pandas as pd
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder
import os

MODEL_PATH = "risk_model.pkl"

# -------- TRAIN & SAVE MODEL (RUN ONCE) --------

def train_and_save_model():
    data = {
        "age": [25, 30, 45, 50, 28, 35, 60, 40, 22, 55, 33, 48],
        "income": [50000, 60000, 40000, 30000, 70000, 45000, 20000, 65000, 80000, 25000, 35000, 42000],
        "duration": [10, 8, 5, 3, 12, 7, 2, 9, 15, 4, 6, 5],
        "goal": [
            "wealth", "retirement", "education", "retirement",
            "wealth", "education", "retirement", "wealth",
            "wealth", "education", "savings", "savings"
        ],
        "emergency_fund": [
            "yes", "yes", "no", "no", "yes",
            "yes", "no", "yes", "yes", "no", "yes", "no"
        ],
        "risk": [
            "high", "medium", "medium", "low", "high",
            "medium", "low", "high", "high", "low", "low", "medium"
        ]
    }

    df = pd.DataFrame(data)

    le_goal = LabelEncoder()
    le_emergency = LabelEncoder()
    le_risk = LabelEncoder()

    df["goal"] = le_goal.fit_transform(df["goal"])
    df["emergency_fund"] = le_emergency.fit_transform(df["emergency_fund"])
    df["risk"] = le_risk.fit_transform(df["risk"])

    X = df[["age", "income", "duration", "goal", "emergency_fund"]]
    y = df["risk"]

    model = LogisticRegression()
    model.fit(X, y)

    joblib.dump((model, le_goal, le_emergency, le_risk), MODEL_PATH)
    print("✅ ML model trained and saved successfully")


# -------- LOAD MODEL --------

def load_model():
    if not os.path.exists(MODEL_PATH):
        train_and_save_model()
    return joblib.load(MODEL_PATH)


model, le_goal, le_emergency, le_risk = load_model()


# -------- PREDICTION FUNCTION --------

def predict_risk(age, income, duration, goal, emergency_fund):
    goal_encoded = le_goal.transform([goal])[0]
    emergency_encoded = le_emergency.transform([emergency_fund])[0]

    prediction = model.predict([[age, income, duration, goal_encoded, emergency_encoded]])
    return le_risk.inverse_transform(prediction)[0]

