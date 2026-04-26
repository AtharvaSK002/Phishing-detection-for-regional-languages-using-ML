# AI-Powered Multilingual SMS Phishing Detection System

## Final Year Major Project

A production-quality full-stack web application that detects SMS phishing/scam messages across **English, Hindi, Hinglish (Hindi in English letters), and mixed-language** SMS using Machine Learning and NLP.

---

## Complete Folder Structure

```
sms-phishing-detection/
|
|-- backend/                          # FastAPI Backend
|   |-- .env                          # Environment variables
|   |-- server.py                     # Main FastAPI application (Auth + APIs)
|   |-- ml_model.py                   # ML model training, prediction & NLP pipeline
|   |-- dataset.py                    # Multilingual phishing/legit SMS dataset (605 messages)
|   |-- requirements.txt              # Python dependencies
|   |-- ml_models/                    # Trained model pickle files
|   |   |-- ensemble_model.pkl        # Ensemble voting classifier
|   |   |-- vectorizer.pkl            # TF-IDF vectorizer
|   |   |-- lr_model.pkl              # Logistic Regression model
|   |   |-- nb_model.pkl              # Naive Bayes model
|   |   |-- rf_model.pkl              # Random Forest model
|   |   |-- svm_model.pkl             # SVM (Support Vector Machine) model
|   |   |-- metrics.pkl               # Model performance metrics
|   |-- tests/
|       |-- backend_test.py           # Pytest test suite (25 tests)
|
|-- frontend/                         # React Frontend
|   |-- .env                          # Frontend environment variables
|   |-- package.json                  # Node.js dependencies
|   |-- tailwind.config.js            # Tailwind CSS configuration
|   |-- postcss.config.js             # PostCSS configuration
|   |-- public/
|   |   |-- index.html                # HTML entry point
|   |-- src/
|       |-- index.js                  # React entry point
|       |-- index.css                 # Global styles (CSS variables, animations, grid-bg)
|       |-- App.js                    # Main app (Router, AuthContext, ProtectedRoute)
|       |-- App.css                   # Component styles
|       |-- pages/
|       |   |-- LandingPage.js        # Hero section, features, scam examples, CTA
|       |   |-- LoginPage.js          # JWT login form
|       |   |-- SignupPage.js         # JWT signup form
|       |   |-- DashboardPage.js      # SMS scanner, prediction results, examples
|       |   |-- HistoryPage.js        # Scan history with timestamps
|       |   |-- ProfilePage.js        # User profile, stats, ML metrics charts
|       |-- components/
|       |   |-- Navbar.js             # Navigation bar component
|       |   |-- ui/                   # Shadcn UI components
|       |       |-- button.jsx
|       |       |-- input.jsx
|       |       |-- label.jsx
|       |       |-- textarea.jsx
|       |       |-- badge.jsx
|       |       |-- progress.jsx
|       |       |-- card.jsx
|       |       |-- dialog.jsx
|       |       |-- dropdown-menu.jsx
|       |       |-- table.jsx
|       |       |-- tabs.jsx
|       |       |-- toast.jsx
|       |       |-- sonner.jsx
|       |       |-- ... (40+ shadcn components)
|       |-- hooks/
|       |   |-- use-toast.js          # Toast hook
|       |-- lib/
|           |-- utils.js              # Utility functions (cn)
|
|-- .env.example                      # Environment variable template
|-- README.md                         # This file
```

---

## Tech Stack

| Layer           | Technology                                               |
| --------------- | -------------------------------------------------------- |
| **Frontend**    | React.js, Tailwind CSS, Shadcn UI, Recharts, Axios      |
| **Backend**     | Python FastAPI, Motor (async MongoDB driver)             |
| **Database**    | MongoDB                                                  |
| **ML/NLP**      | Scikit-learn, TF-IDF, LR, NB, RF, SVM, NLTK             |
| **Auth**        | JWT (PyJWT), bcrypt password hashing, httpOnly cookies    |
| **Charts**      | Recharts (PieChart, BarChart)                            |
| **UI Library**  | Shadcn UI + Lucide React icons                           |

---

## Machine Learning Architecture

### Dataset: 605 multilingual SMS messages
- **355 phishing** messages across 15+ scam categories
- **250 legitimate** messages across all language types

### Scam Categories Covered
Banking, Lottery, OTP fraud, KYC scam, UPI scam, Job scam, Delivery scam,
Aadhaar scam, PAN card fraud, Loan scam, Insurance scam, Crypto scam,
SIM swap, Tax fraud, Government scheme fraud, WhatsApp/Telegram scams

### Languages Supported
1. **English** - "Your bank account is blocked. Click here immediately."
2. **Hindi (Devanagari)** - "आपका बैंक खाता ब्लॉक हो गया है। तुरंत सत्यापित करें।"
3. **Hinglish (Romanized Hindi)** - "Aapka account block ho gaya hai, turant verify karein"
4. **Mixed Language** - "Your account block ho gaya hai, verify now"

### NLP Preprocessing Pipeline
1. Lowercase normalization
2. URL detection & replacement
3. Emoji removal
4. Repeated character normalization
5. Special character removal (preserving Devanagari)
6. Hindi stopword removal (custom 70+ stopwords)
7. Hinglish normalization

### Feature Extraction
- **TF-IDF Vectorizer**: max_features=8000, ngram_range=(1,3), sublinear_tf=True

### Models Trained & Accuracy

| Model               | Accuracy | Precision | Recall | F1 Score |
| -------------------- | -------- | --------- | ------ | -------- |
| Logistic Regression  | 92.56%   | 92.42%    | 92.56% | 92.42%   |
| Naive Bayes          | 95.87%   | 95.87%    | 95.87% | 95.83%   |
| Random Forest        | 88.43%   | 88.43%    | 88.43% | 88.01%   |
| **SVM**              | **96.69%** | **96.69%** | **96.69%** | **96.67%** |
| **Ensemble (Weighted)** | **96.69%** | **96.69%** | **96.69%** | **96.67%** |

### Ensemble Strategy
Weighted Soft Voting: LR(1) + NB(2) + RF(1) + SVM(3)

### Pattern Analysis Engine
- **Urgency patterns**: "immediately", "turant", "jaldi", "warna"
- **Threat patterns**: "blocked", "suspended", "FIR", "legal action"
- **Reward patterns**: "won", "lottery", "prize", "cashback"
- **Credential patterns**: "share OTP", "enter PIN", "bank details"

---

## API Endpoints

### Authentication
| Method | Endpoint              | Description          | Auth Required |
| ------ | --------------------- | -------------------- | ------------- |
| POST   | `/api/auth/register`  | Create new account   | No            |
| POST   | `/api/auth/login`     | Login with email/pwd | No            |
| POST   | `/api/auth/logout`    | Logout (clear cookies) | No          |
| GET    | `/api/auth/me`        | Get current user     | Yes           |
| POST   | `/api/auth/refresh`   | Refresh access token | Refresh Token |

### ML Prediction
| Method | Endpoint           | Description               | Auth Required |
| ------ | ------------------ | ------------------------- | ------------- |
| POST   | `/api/predict`     | Analyze SMS for phishing  | Yes           |

### History & Profile
| Method | Endpoint              | Description            | Auth Required |
| ------ | --------------------- | ---------------------- | ------------- |
| GET    | `/api/history`        | Get scan history       | Yes           |
| DELETE | `/api/history`        | Clear all history      | Yes           |
| GET    | `/api/profile`        | Get user profile       | Yes           |
| GET    | `/api/stats`          | Get scan statistics    | Yes           |
| GET    | `/api/model-metrics`  | Get ML model metrics   | No            |

### Example API Request & Response

**POST /api/predict**
```json
// Request
{
  "message": "Aapka bank account block ho gaya hai. Turant verify karein warna band ho jayega."
}

// Response
{
  "prediction": "phishing",
  "phishing_probability": 96.5,
  "legitimate_probability": 3.5,
  "risk_level": "critical",
  "language_detected": "hinglish",
  "suspicious_keywords": ["block", "turant", "verify karein", "warna", "band"],
  "reasons": [
    "Urgent language detected - creates pressure to act quickly",
    "Account threat pattern found - threatens service disruption",
    "Banking/financial keywords present"
  ],
  "processed_text": "aapka bank account block gaya turant verify warna account band jayega"
}
```

---

## Pages & Features

### 1. Landing Page (`/`)
- Animated hero with typewriter text effect
- Terminal-style code mockup showing analysis
- Common scam examples banner (6 multilingual examples)
- Technical architecture feature cards
- CTA section

### 2. Login Page (`/login`)
- Email/password form with validation
- Show/hide password toggle
- Error handling with formatted API errors
- Redirect to dashboard on success

### 3. Signup Page (`/signup`)
- Name, email, password registration
- Minimum 6 character password validation
- Duplicate email detection
- Auto-login after registration

### 4. Dashboard (`/dashboard`) - Protected
- **Stats Bar**: Total scans, Phishing detected, Legitimate detected
- **SMS Scanner**: Large textarea input with 2000 char limit
- **Quick Test Examples**: 6 clickable multilingual examples
- **Result Card**: Prediction label (PHISHING/LEGITIMATE), probability bars, risk badge, language detected, suspicious keywords, analysis reasons
- **Phishing Tips**: Safety awareness sidebar

### 5. History Page (`/history`) - Protected
- Chronological scan history list
- Per-scan details: message, prediction, confidence, language, keywords
- Clear all history button
- Empty state when no scans

### 6. Profile Page (`/profile`) - Protected
- User info card (name, email, role, join date)
- Statistics cards (total, phishing, legit)
- **Pie Chart**: Scan distribution (phishing vs legit)
- **Bar Chart**: ML model accuracy comparison (5 models)
- **Metrics Table**: Full precision/recall/F1 for all models

---

## Environment Variables

### Backend (`.env`)
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="sms_phishing_db"
JWT_SECRET="<random-64-char-hex-string>"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="admin123"
FRONTEND_URL="http://localhost:3000"
```

### Frontend (`.env`)
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

---

## Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB 6+

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('punkt_tab')"
python ml_model.py       # Train ML models
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend Setup
```bash
cd frontend
yarn install
yarn start               # Starts on port 3000
```

---

## Testing

### Backend Tests (25 tests)
```bash
cd backend
pytest tests/backend_test.py -v
```

### Test Examples
```
English Phishing:   "Your bank account has been blocked. Click here immediately."
                     → PHISHING (93.2% confidence)

Hinglish Phishing:  "Aapka account block ho gaya hai, turant verify karein"
                     → PHISHING (96.5% confidence)

English Legitimate: "Your order has been shipped. Delivery by tomorrow."
                     → LEGITIMATE (95.6% confidence)

Hinglish Legitimate: "Aapka order ship ho gaya hai. Kal tak aa jayega."
                      → LEGITIMATE (92.8% confidence)
```

---

## Design System

| Element     | Value                                      |
| ----------- | ------------------------------------------ |
| Background  | `#050505` (base), `#111111` (surface)      |
| Brand Color | `#ff5500` (Signal Orange)                  |
| Safe Color  | `#33ff88` (Green)                          |
| Danger Color| `#ff3b30` (Red)                            |
| Warning     | `#ffaa00` (Amber)                          |
| Heading Font| Chivo (900, 700)                           |
| Body Font   | JetBrains Mono (monospace)                 |
| Border      | `#262626` default, `#ff5500` focus         |
| Border Radius | `rounded-sm` (sharp technical feel)      |

---

## Viva Questions & Answers

### Q1: What is the purpose of this project?
This system detects SMS phishing/scam messages using Machine Learning. It supports multiple Indian languages including English, Hindi, Hinglish, and mixed-language SMS.

### Q2: What ML models are used?
We use an ensemble of 4 models: Logistic Regression, Naive Bayes, Random Forest, and SVM (Support Vector Machine). The ensemble uses weighted soft voting where SVM (weight=3) and Naive Bayes (weight=2) get higher weights.

### Q3: What is TF-IDF?
TF-IDF (Term Frequency-Inverse Document Frequency) converts text to numerical vectors. TF measures how often a word appears in a document, IDF measures how unique a word is across all documents. Words common in phishing (like "verify", "blocked") get high TF-IDF scores.

### Q4: How does the system detect Hinglish?
We check for common Hindi words written in English letters (like "hai", "karo", "karein", "aapka"). If 2+ such words are found, the text is classified as Hinglish. We also have custom Hindi stopwords removal for both Devanagari and Romanized text.

### Q5: What is the accuracy of the model?
The ensemble classifier achieves 96.69% accuracy on the test set. SVM alone also achieves 96.69%. All models individually score above 88%.

### Q6: How does JWT authentication work?
On login/register, the server generates an access token (1 hour) and refresh token (7 days). These are stored as httpOnly cookies (preventing XSS). Each protected API call reads the token from cookies, verifies it with the JWT secret, and identifies the user.

### Q7: What preprocessing steps are used?
1. Lowercase normalization
2. URL detection and replacement
3. Emoji removal
4. Repeated character normalization
5. Special character removal (preserving Devanagari)
6. Hindi stopword removal
7. Tokenization

### Q8: What scam types can it detect?
Banking fraud, lottery/prize scams, OTP fraud, KYC scams, UPI/digital payment scams, job scams, delivery/courier scams, Aadhaar/PAN card fraud, loan scams, insurance fraud, crypto scams, SIM swap, tax fraud, and government scheme fraud.

### Q9: How is the dataset structured?
605 total messages: 355 phishing + 250 legitimate. Each category has messages in English, Hindi (Devanagari), Hinglish (Romanized Hindi), and mixed language.

### Q10: What is the difference between Naive Bayes and SVM?
Naive Bayes assumes feature independence and uses probability calculations (Bayes theorem). SVM finds the optimal hyperplane that separates classes with maximum margin. SVM typically performs better on text classification tasks, which is why it's weighted highest (3) in our ensemble.

---

## Project Credits
**AI-Powered Multilingual SMS Phishing Detection System**
Final Year Major Project | Computer Science Engineering
