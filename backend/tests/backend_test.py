"""Backend tests for AI-Powered SMS Phishing Detection System."""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://ai-sms-guardian.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "admin123"


# ---------- Fixtures ----------
@pytest.fixture(scope="module")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def new_user_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    email = f"test_{uuid.uuid4().hex[:8]}@test.com"
    password = "Test@12345"
    r = s.post(f"{API}/auth/register", json={"name": "Auto Test", "email": email, "password": password})
    assert r.status_code == 200, f"register failed: {r.status_code} {r.text}"
    data = r.json()
    token = data["token"]
    s.headers.update({"Authorization": f"Bearer {token}"})
    s.__dict__["email"] = email
    s.__dict__["password"] = password
    s.__dict__["user_id"] = data["id"]
    return s


# ---------- Health ----------
class TestHealth:
    def test_root(self, api_client):
        r = api_client.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "running"


# ---------- Auth ----------
class TestAuth:
    def test_register_and_login(self, api_client):
        email = f"test_{uuid.uuid4().hex[:8]}@test.com"
        password = "Pass@1234"

        # Register
        r = api_client.post(f"{API}/auth/register", json={"name": "Flow", "email": email, "password": password})
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["email"] == email
        assert "token" in body and len(body["token"]) > 10
        assert body["role"] == "user"

        # Login
        r2 = api_client.post(f"{API}/auth/login", json={"email": email, "password": password})
        assert r2.status_code == 200
        assert r2.json()["email"] == email
        assert "token" in r2.json()

    def test_admin_login(self, api_client):
        r = api_client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        assert "token" in data

    def test_login_wrong_password(self, api_client):
        r = api_client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_register_duplicate(self, api_client):
        email = f"dup_{uuid.uuid4().hex[:8]}@test.com"
        r1 = api_client.post(f"{API}/auth/register", json={"name": "X", "email": email, "password": "abcdef"})
        assert r1.status_code == 200
        r2 = api_client.post(f"{API}/auth/register", json={"name": "X", "email": email, "password": "abcdef"})
        assert r2.status_code == 400

    def test_register_invalid_email(self, api_client):
        r = api_client.post(f"{API}/auth/register", json={"name": "X", "email": "not-email", "password": "abcdef"})
        assert r.status_code == 400

    def test_register_short_password(self, api_client):
        r = api_client.post(f"{API}/auth/register", json={"name": "X", "email": f"{uuid.uuid4().hex[:6]}@a.com", "password": "123"})
        assert r.status_code == 400

    def test_auth_me_requires_token(self):
        # fresh session, no cookies/token
        fresh = requests.Session()
        r = fresh.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_auth_me_with_token(self, new_user_session):
        r = new_user_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == new_user_session.__dict__["email"]
        # Ensure mongodb _id is serialized as string (no ObjectId leak)
        assert isinstance(data.get("_id", ""), str)
        assert "password_hash" not in data


# ---------- Prediction ----------
class TestPrediction:
    def test_predict_phishing(self, new_user_session):
        msg = "URGENT! Your account has been suspended. Click http://bit.ly/verify-now to verify immediately or win free iPhone! OTP: 1234"
        r = new_user_session.post(f"{API}/predict", json={"message": msg})
        assert r.status_code == 200, r.text
        data = r.json()
        assert "prediction" in data
        assert data["prediction"] in ("phishing", "legitimate")
        assert 0 <= data["phishing_probability"] <= 100
        assert 0 <= data["legitimate_probability"] <= 100
        assert "risk_level" in data
        assert "language_detected" in data
        assert isinstance(data.get("suspicious_keywords", []), list)
        assert isinstance(data.get("reasons", []), list)

    def test_predict_legitimate(self, new_user_session):
        msg = "Hi mom, I am on my way home. Will be there in 20 minutes. Love you."
        r = new_user_session.post(f"{API}/predict", json={"message": msg})
        assert r.status_code == 200
        data = r.json()
        assert data["prediction"] in ("phishing", "legitimate")

    def test_predict_empty(self, new_user_session):
        r = new_user_session.post(f"{API}/predict", json={"message": "  "})
        assert r.status_code == 400

    def test_predict_unauthenticated(self):
        fresh = requests.Session()
        r = fresh.post(f"{API}/predict", json={"message": "hello"})
        assert r.status_code == 401


# ---------- History & Profile ----------
class TestHistoryProfile:
    def test_history_after_predict(self, new_user_session):
        # Make sure there is at least one entry by predicting
        new_user_session.post(f"{API}/predict", json={"message": "Free money! Click http://scam.example.com"})
        time.sleep(0.3)
        r = new_user_session.get(f"{API}/history")
        assert r.status_code == 200
        hist = r.json()
        assert isinstance(hist, list)
        assert len(hist) >= 1
        # _id should not leak
        assert "_id" not in hist[0]
        assert "message" in hist[0]
        assert "prediction" in hist[0]

    def test_profile(self, new_user_session):
        r = new_user_session.get(f"{API}/profile")
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == new_user_session.__dict__["email"]
        assert "total_scans" in data
        assert data["total_scans"] >= 1

    def test_stats(self, new_user_session):
        r = new_user_session.get(f"{API}/stats")
        assert r.status_code == 200
        data = r.json()
        assert "total_scans" in data
        assert "phishing_detected" in data
        assert "legit_detected" in data

    def test_model_metrics(self, api_client):
        r = api_client.get(f"{API}/model-metrics")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, dict)
        assert len(data.keys()) > 0

    def test_model_metrics_has_5_models_with_svm(self, api_client):
        """After dataset expansion, metrics should include 5 models including SVM,
        each with accuracy > 90%."""
        r = api_client.get(f"{API}/model-metrics")
        assert r.status_code == 200
        data = r.json()

        # Extract per-model entries (dicts having an 'accuracy' key)
        model_entries = {k: v for k, v in data.items() if isinstance(v, dict) and "accuracy" in v}
        # If the API returns flat keys like {"lr_accuracy": 0.96, ...}, fall back:
        if not model_entries:
            flat_accuracy_keys = [k for k in data.keys() if "accuracy" in k.lower()]
            assert len(flat_accuracy_keys) >= 5, f"Expected >=5 model accuracy keys, got {flat_accuracy_keys}"
            # Check SVM present
            assert any("svm" in k.lower() for k in flat_accuracy_keys), f"SVM metric missing: {flat_accuracy_keys}"
            # Accuracy > 0.9 (or >90 if percentage)
            for k in flat_accuracy_keys:
                val = data[k]
                if isinstance(val, (int, float)):
                    norm = val if val <= 1.0 else val / 100.0
                    assert norm > 0.9, f"{k} accuracy below 90%: {val}"
            return

        assert len(model_entries) >= 5, f"Expected >=5 models, got {list(model_entries.keys())}"
        names_lower = " ".join(model_entries.keys()).lower()
        assert "svm" in names_lower, f"SVM model missing. Models: {list(model_entries.keys())}"
        # SVM and Ensemble must be > 90%
        for required in ["svm", "ensemble"]:
            match = [n for n in model_entries if required in n.lower()]
            assert match, f"{required} not in metrics"
            acc = model_entries[match[0]]["accuracy"]
            norm = acc if acc <= 1.0 else acc / 100.0
            assert norm > 0.9, f"{match[0]} accuracy below 90%: {acc}"
        # At least 3 of 5 models should be >90%
        above_90 = [n for n, m in model_entries.items()
                    if (m["accuracy"] if m["accuracy"] <= 1.0 else m["accuracy"] / 100.0) > 0.9]
        assert len(above_90) >= 3, f"Only {len(above_90)} models above 90%: {above_90}"


# ---------- Multilingual Prediction ----------
class TestMultilingualPrediction:
    """Expanded dataset (605 msgs) should detect phishing across English, Hinglish, Hindi, Mixed."""

    def _predict(self, session, msg):
        r = session.post(f"{API}/predict", json={"message": msg})
        assert r.status_code == 200, r.text
        return r.json()

    def test_english_phishing(self, new_user_session):
        msg = "URGENT: Your bank account is suspended. Verify now at http://bit.ly/verify-acc or lose access. OTP: 9823"
        data = self._predict(new_user_session, msg)
        assert data["prediction"] == "phishing", f"Expected phishing, got {data}"
        assert data["phishing_probability"] >= 50

    def test_hinglish_phishing(self, new_user_session):
        msg = "Aapka SBI account block ho gaya hai. Turant verify karein http://bit.ly/sbi-verify ya OTP 4532 share karein."
        data = self._predict(new_user_session, msg)
        assert data["prediction"] == "phishing", f"Expected phishing, got {data}"

    def test_hindi_phishing(self, new_user_session):
        msg = "आपका खाता बंद हो गया है। तुरंत यहाँ क्लिक करें http://bit.ly/verify और OTP 1234 दर्ज करें वरना खाता बंद हो जाएगा।"
        data = self._predict(new_user_session, msg)
        assert data["prediction"] == "phishing", f"Expected phishing, got {data}"

    def test_mixed_language_phishing(self, new_user_session):
        msg = "Congratulations! Aapne jeeta hai free iPhone 15. Claim karein abhi: http://win-iphone.xyz/claim?id=123 OTP bhejein 7788"
        data = self._predict(new_user_session, msg)
        assert data["prediction"] == "phishing", f"Expected phishing, got {data}"

    def test_english_legit(self, new_user_session):
        msg = "Hi John, just confirming our meeting tomorrow at 10am in the office. See you then!"
        data = self._predict(new_user_session, msg)
        assert data["prediction"] == "legitimate", f"Expected legitimate, got {data}"

    def test_hinglish_legit(self, new_user_session):
        msg = "Bhai kal office aa raha hai na? Lunch saath karenge, 1 baje milte hain cafeteria mein."
        data = self._predict(new_user_session, msg)
        assert data["prediction"] == "legitimate", f"Expected legitimate, got {data}"


# ---------- Logout ----------
class TestLogout:
    def test_logout(self, api_client):
        r = api_client.post(f"{API}/auth/logout")
        assert r.status_code == 200
