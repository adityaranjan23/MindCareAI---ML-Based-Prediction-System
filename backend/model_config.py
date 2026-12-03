FEATURES = [
    "Gender",
    "Age",
    "Academic Pressure",
    "CGPA",
    "Study Satisfaction",
    "Sleep Duration",
    "Dietary Habits",
    "Degree",
    "Have you ever had suicidal thoughts ?",
    "Work/Study Hours",
    "Financial Stress",
    "Family History of Mental Illness",
]

NUMERIC_FIELDS = {
    "Age": (16, 100),
    "Academic Pressure": (0, 5),
    "CGPA": (0, 10),
    "Study Satisfaction": (0, 5),
    "Work/Study Hours": (0, 24),
    "Financial Stress": (0, 5),
}

CATEGORICAL_FIELDS = {
    "Gender": ["Male", "Female", "Other"],
    "Sleep Duration": [
        "Less than 5 hours", "5-6 hours", "7-8 hours",
        "More than 8 hours", "Others"
    ],
    "Dietary Habits": ["Healthy", "Moderate", "Unhealthy", "Others"],
    "Have you ever had suicidal thoughts ?": ["Yes", "No"],
    "Family History of Mental Illness": ["Yes", "No"],
}
