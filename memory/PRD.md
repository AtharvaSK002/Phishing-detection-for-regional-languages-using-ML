# AI-Powered Multilingual SMS Phishing Detection System - PRD

## Original Problem Statement
Build a complete Final Year Major Project: AI-Powered Multilingual SMS Phishing Detection System. Detect phishing/scam SMS in English, Hindi, Hinglish, and mixed-language formats using ML + Full Stack Web Development.

## Architecture
- **Frontend**: React.js + Tailwind CSS + Shadcn UI + Recharts
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **ML**: Scikit-learn (TF-IDF + Logistic Regression + Naive Bayes + Random Forest ensemble)
- **Auth**: JWT with httpOnly cookies + bcrypt password hashing

## User Personas
- **Students**: Final year project demonstration
- **End Users**: People who want to verify SMS authenticity
- **Admins**: System administrators

## Core Requirements (Static)
1. Multilingual SMS phishing detection (EN/HI/Hinglish/Mixed)
2. JWT Authentication (signup, login, logout)
3. ML prediction with confidence scores, keyword extraction, risk analysis
4. Scan history tracking per user
5. User profile with statistics & ML model metrics
6. Dark theme with orange accents (cybersecurity aesthetic)

## What's Been Implemented (April 23, 2026)
- Full landing page with animated hero, typewriter effect, scam examples, features section
- JWT auth with signup/login/logout, admin seeding, protected routes
- ML pipeline: 150+ multilingual training samples, TF-IDF vectorizer, ensemble classifier
- Dashboard with SMS scanner, result visualization, confidence bars, keyword extraction
- History page with scan records
- Profile page with pie chart, bar chart, model metrics comparison table
- Orange/black cybersecurity terminal theme with Chivo + JetBrains Mono fonts

## Testing Results
- Backend: 25/25 tests passing (100%) - iteration 2
- Frontend: All flows working (100%)
- Dataset: 605 total messages (355 phishing + 250 legit)
- Models: LR 92.56%, NB 95.87%, RF 88.43%, SVM 96.69%, Ensemble 96.69%

## Prioritized Backlog
### P0 (Done)
- [x] Landing page, Auth, Dashboard, History, Profile
- [x] ML model training & prediction API
- [x] Multilingual support (EN/HI/Hinglish/Mixed)

### P1 (Next)
- [ ] CSV bulk upload for batch scanning
- [ ] PDF report export
- [ ] Admin dashboard with all-user stats
- [ ] Brute force protection on login

### P2 (Future)
- [ ] Password reset flow
- [ ] Dark/light theme toggle
- [ ] Real-time scam alert feed
- [ ] Model retraining interface

## Next Tasks
1. Add CSV bulk upload feature
2. Add PDF report generation
3. Implement admin dashboard
4. Add brute force login protection
5. Add more training data for improved accuracy
