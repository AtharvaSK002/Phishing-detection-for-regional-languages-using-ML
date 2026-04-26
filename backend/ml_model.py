"""
Multilingual SMS Phishing Detection ML Model
Supports: English, Hindi, Hinglish, Mixed Language
Models: Logistic Regression, Naive Bayes, Random Forest
"""

import os
import re
import pickle
import logging
import numpy as np
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.svm import LinearSVC, SVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from dataset import get_dataset

logger = logging.getLogger(__name__)

MODEL_DIR = Path(__file__).parent / "ml_models"
MODEL_DIR.mkdir(exist_ok=True)

# Hindi stopwords (common)
HINDI_STOPWORDS = {
    "ka", "ke", "ki", "hai", "hain", "ho", "tha", "thi", "the",
    "ko", "se", "mein", "par", "ne", "aur", "ya", "bhi", "jo",
    "kya", "ek", "ye", "wo", "is", "us", "in", "un", "jab", "tab",
    "kab", "ab", "toh", "nahi", "na", "mat", "koi", "kuch", "sab",
    "bahut", "bohot", "apna", "apne", "apni", "mere", "mera", "meri",
    "tera", "tere", "teri", "uska", "uski", "uske", "hamara", "hamari",
    "hamare", "tumhara", "tumhari", "tumhare", "unka", "unki", "unke",
    "woh", "yeh", "isme", "usme", "jisme", "liye", "wala", "wali",
    "wale", "kaise", "kaisa", "kaisi", "kitna", "kitni", "kitne",
}

# Phishing keywords for detection
PHISHING_KEYWORDS = {
    # English
    "urgent", "immediately", "verify", "blocked", "suspended", "click",
    "link", "won", "winner", "prize", "lottery", "congratulations",
    "claim", "free", "offer", "limited", "expire", "expired",
    "unauthorized", "suspicious", "alert", "warning", "penalty",
    "legal", "action", "freeze", "frozen", "deactivate", "reactivate",
    "otp", "pin", "password", "share", "enter", "submit",
    "kyc", "aadhaar", "aadhar", "pan card", "hack", "hacked",
    "compromised", "investigation", "flagged", "seized", "arrest",
    "processing fee", "registration fee", "clearance fee",
    "guaranteed returns", "double your money", "earn daily",
    "work from home", "no investment", "no documents",
    # Hinglish
    "turant", "abhi", "jaldi", "warna", "nahi toh",
    "block", "band", "verify karein", "click karein",
    "jeeti", "jeeta", "jeet", "inam", "inaam",
    "update karein", "pay karein", "share karo", "batao",
    "karo", "karein", "karna", "bejhe", "bhejiye",
    "hack ho gaya", "band ho jayega", "kat gaye",
    "khatarnak", "mushkil", "paisa double", "kamao",
    "turant call", "FIR darj", "challan",
    "secure karne", "download karo", "install karo",
}

URGENCY_PATTERNS = [
    r"immediately|urgent|turant|abhi|jaldi|right now|hurry",
    r"within \d+ (hours?|minutes?|ghante|mint)",
    r"warna|nahi toh|otherwise|or else",
    r"last chance|final warning|aakhri mauka",
    r"\d+ (hours?|days?) (left|remaining|baaki|bache)",
    r"before (midnight|tonight|today|deadline)",
    r"act now|don.?t delay|time running out",
]

THREAT_PATTERNS = [
    r"block(ed)?|suspend(ed)?|deactivat(ed)?|band|rok|frozen|freeze",
    r"legal action|penalty|jurmana|fine|FIR",
    r"investigation|inquiry|janch",
    r"close|shut|terminate|samapt",
    r"arrest|seize|confiscate",
    r"disconnection|kat jayega|band ho jayega",
    r"hack(ed)?|compromis(ed)?|breach",
    r"cancel|cancelled|cancel hoga",
]

REWARD_PATTERNS = [
    r"won|winner|jeeti|jeeta|jeet gaye",
    r"prize|inam|inaam|reward|gift",
    r"lottery|lucky draw|jackpot",
    r"free|muft|complimentary",
    r"cashback|cash back|refund",
    r"rs\.?\s*\d+[\d,]*\s*(lakh|crore)?",
    r"earn.*daily|kamao.*daily",
    r"guaranteed.*return|double.*money|paisa.*double",
    r"no investment|zero investment|koi investment nahi",
]

CREDENTIAL_PATTERNS = [
    r"(share|enter|give|provide|batao|bhejein|de do).*(otp|pin|password|cvv|mpin)",
    r"(otp|pin|password|cvv|mpin).*(share|enter|give|provide|batao|bhejein|de do)",
    r"bank\s*details|account\s*details|card\s*number",
    r"login\s*credentials|net\s*banking\s*password",
]


def preprocess_text(text):
    """Multilingual text preprocessing."""
    text = text.lower().strip()
    # Remove URLs
    text = re.sub(r'https?://\S+|www\.\S+', ' url_link ', text)
    # Remove emojis
    text = re.sub(r'[\U00010000-\U0010ffff]', '', text, flags=re.UNICODE)
    # Normalize repeated characters
    text = re.sub(r'(.)\1{3,}', r'\1\1', text)
    # Remove special characters but keep Devanagari
    text = re.sub(r'[^\w\s\u0900-\u097F]', ' ', text)
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    # Remove Hindi stopwords (for Romanized Hindi)
    words = text.split()
    words = [w for w in words if w not in HINDI_STOPWORDS]
    return ' '.join(words)


def detect_language(text):
    """Detect language of the SMS."""
    devanagari_count = len(re.findall(r'[\u0900-\u097F]', text))
    english_count = len(re.findall(r'[a-zA-Z]', text))
    total = devanagari_count + english_count
    if total == 0:
        return "unknown"
    devanagari_ratio = devanagari_count / total
    if devanagari_ratio > 0.5:
        return "hindi"
    elif devanagari_ratio > 0.1:
        return "mixed"
    # Check for Hinglish patterns
    hinglish_words = {"hai", "hain", "karo", "karein", "karna", "aapka", "aapke",
                      "aapki", "nahi", "wala", "wali", "mein", "toh", "abhi",
                      "turant", "warna", "kyunki", "lekin", "agar", "bhi"}
    words = set(text.lower().split())
    if len(words & hinglish_words) >= 2:
        return "hinglish"
    return "english"


def extract_suspicious_keywords(text):
    """Extract suspicious phishing keywords from text."""
    text_lower = text.lower()
    found = []
    for kw in PHISHING_KEYWORDS:
        if kw in text_lower:
            found.append(kw)
    return list(set(found))


def analyze_patterns(text):
    """Analyze text for phishing patterns and generate explanations."""
    text_lower = text.lower()
    reasons = []

    for pattern in URGENCY_PATTERNS:
        if re.search(pattern, text_lower):
            reasons.append("Urgent language detected - creates pressure to act quickly")
            break

    for pattern in THREAT_PATTERNS:
        if re.search(pattern, text_lower):
            reasons.append("Account threat pattern found - threatens service disruption")
            break

    for pattern in REWARD_PATTERNS:
        if re.search(pattern, text_lower):
            reasons.append("Suspicious reward/prize claim detected")
            break

    if re.search(r'otp|pin|password|passcode', text_lower):
        reasons.append("Requests sensitive credentials (OTP/PIN/Password)")

    for pattern in CREDENTIAL_PATTERNS:
        if re.search(pattern, text_lower):
            reasons.append("Explicit request to share confidential information")
            break

    if re.search(r'https?://|www\.|click.*link|link.*click', text_lower):
        reasons.append("Contains suspicious link or URL")

    if re.search(r'kyc|aadhaar|aadhar|pan\s*card|verification', text_lower):
        reasons.append("Fake KYC/verification request pattern")

    if re.search(r'bank|account|credit|debit|transaction|upi', text_lower):
        reasons.append("Banking/financial keywords present")

    if re.search(r'pay\s*rs|rs\.?\s*\d+|fee|charge|processing', text_lower):
        reasons.append("Requests monetary payment")

    if re.search(r'loan.*\d+.*lakh|instant.*loan|pre.?approved', text_lower):
        reasons.append("Suspicious loan offer detected")

    return reasons


def train_model():
    """Train the multilingual phishing detection model."""
    logger.info("Starting model training...")
    data = get_dataset()
    texts = [d[0] for d in data]
    labels = [d[1] for d in data]

    processed_texts = [preprocess_text(t) for t in texts]

    vectorizer = TfidfVectorizer(
        max_features=8000,
        ngram_range=(1, 3),
        min_df=1,
        max_df=0.95,
        sublinear_tf=True,
        analyzer='word',
    )
    X = vectorizer.fit_transform(processed_texts)
    y = np.array(labels)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Train individual models
    lr = LogisticRegression(max_iter=2000, C=5.0, random_state=42, solver='lbfgs')
    nb = MultinomialNB(alpha=0.3)
    rf = RandomForestClassifier(n_estimators=200, random_state=42, max_depth=30, min_samples_split=2)
    svm_base = LinearSVC(max_iter=3000, random_state=42, C=1.5)
    svm = CalibratedClassifierCV(svm_base, cv=3)

    lr.fit(X_train, y_train)
    nb.fit(X_train, y_train)
    rf.fit(X_train, y_train)
    svm.fit(X_train, y_train)

    # Ensemble voting classifier - weight better models more
    ensemble = VotingClassifier(
        estimators=[('lr', lr), ('nb', nb), ('rf', rf), ('svm', svm)],
        voting='soft',
        weights=[1, 2, 1, 3]  # SVM and NB weighted higher
    )
    ensemble.fit(X_train, y_train)

    # Evaluate
    models = {'Logistic Regression': lr, 'Naive Bayes': nb, 'Random Forest': rf, 'SVM': svm, 'Ensemble': ensemble}
    metrics = {}
    for name, model in models.items():
        y_pred = model.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
        metrics[name] = {
            'accuracy': round(acc * 100, 2),
            'precision': round(report['weighted avg']['precision'] * 100, 2),
            'recall': round(report['weighted avg']['recall'] * 100, 2),
            'f1_score': round(report['weighted avg']['f1-score'] * 100, 2),
        }
        logger.info(f"{name}: Accuracy={acc:.4f}")

    # Save models
    with open(MODEL_DIR / "ensemble_model.pkl", "wb") as f:
        pickle.dump(ensemble, f)
    with open(MODEL_DIR / "vectorizer.pkl", "wb") as f:
        pickle.dump(vectorizer, f)
    with open(MODEL_DIR / "lr_model.pkl", "wb") as f:
        pickle.dump(lr, f)
    with open(MODEL_DIR / "nb_model.pkl", "wb") as f:
        pickle.dump(nb, f)
    with open(MODEL_DIR / "rf_model.pkl", "wb") as f:
        pickle.dump(rf, f)
    with open(MODEL_DIR / "svm_model.pkl", "wb") as f:
        pickle.dump(svm, f)
    with open(MODEL_DIR / "metrics.pkl", "wb") as f:
        pickle.dump(metrics, f)

    logger.info("Model training complete. Files saved.")
    return metrics


def load_model():
    """Load trained model and vectorizer."""
    model_path = MODEL_DIR / "ensemble_model.pkl"
    vec_path = MODEL_DIR / "vectorizer.pkl"

    if not model_path.exists() or not vec_path.exists():
        logger.info("Models not found, training now...")
        train_model()

    with open(model_path, "rb") as f:
        model = pickle.load(f)
    with open(vec_path, "rb") as f:
        vectorizer = pickle.load(f)
    return model, vectorizer


def predict_sms(text, model=None, vectorizer=None):
    """Predict if SMS is phishing or legitimate."""
    if model is None or vectorizer is None:
        model, vectorizer = load_model()

    processed = preprocess_text(text)
    X = vectorizer.transform([processed])

    prediction = model.predict(X)[0]
    probabilities = model.predict_proba(X)[0]

    phishing_prob = round(float(probabilities[1]) * 100, 1)
    legit_prob = round(float(probabilities[0]) * 100, 1)

    language = detect_language(text)
    keywords = extract_suspicious_keywords(text)
    reasons = analyze_patterns(text)

    if not reasons:
        if prediction == 1:
            reasons.append("ML model detected phishing patterns in text")
        else:
            reasons.append("No suspicious patterns detected - message appears safe")

    risk_level = "low"
    if phishing_prob >= 80:
        risk_level = "critical"
    elif phishing_prob >= 60:
        risk_level = "high"
    elif phishing_prob >= 40:
        risk_level = "medium"

    return {
        "prediction": "phishing" if prediction == 1 else "legitimate",
        "phishing_probability": phishing_prob,
        "legitimate_probability": legit_prob,
        "risk_level": risk_level,
        "language_detected": language,
        "suspicious_keywords": keywords,
        "reasons": reasons,
        "processed_text": processed,
    }


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    metrics = train_model()
    print("\n=== Model Training Results ===")
    for name, m in metrics.items():
        print(f"{name}: Accuracy={m['accuracy']}%, F1={m['f1_score']}%")

    # Test predictions
    test_messages = [
        "Your bank account has been blocked. Click here immediately.",
        "Aapka bank account block ho gaya hai, turant verify karein",
        "Your order has been shipped. Delivery by tomorrow.",
        "Aapka order ship ho gaya hai. Kal tak aa jayega.",
        "Congratulations! Aapne lottery jeeti hai",
        "OTP share mat karo",
        "Meeting reminder at 3 PM today",
    ]
    model, vec = load_model()
    print("\n=== Test Predictions ===")
    for msg in test_messages:
        result = predict_sms(msg, model, vec)
        print(f"\nMessage: {msg}")
        print(f"Prediction: {result['prediction'].upper()}")
        print(f"Phishing: {result['phishing_probability']}% | Legit: {result['legitimate_probability']}%")
        print(f"Language: {result['language_detected']}")
