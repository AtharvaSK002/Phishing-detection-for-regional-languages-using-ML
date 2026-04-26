from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import re
import logging
import secrets
import bcrypt
import jwt
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone, timedelta

from ml_model import predict_sms, load_model, train_model

ROOT_DIR = Path(__file__).parent

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# JWT Config
JWT_ALGORITHM = "HS256"

def get_jwt_secret():
    return os.environ.get("JWT_SECRET", "default_secret_change_me_in_production")

# Password hashing
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

# Token creation
def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id, "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=60),
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

# Auth helper
async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        user["id"] = user["_id"]
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def set_auth_cookies(response: Response, access_token: str, refresh_token: str):
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")

# --- Pydantic Models ---
class RegisterInput(BaseModel):
    name: str
    email: str
    password: str

class LoginInput(BaseModel):
    email: str
    password: str

class PredictInput(BaseModel):
    message: str

class ForgotPasswordInput(BaseModel):
    email: str

class ResetPasswordInput(BaseModel):
    token: str
    new_password: str

# --- Auth Endpoints ---
@api_router.post("/auth/register")
async def register(input_data: RegisterInput, response: Response):
    email = input_data.email.lower().strip()
    if not re.match(r'^[^@]+@[^@]+\.[^@]+$', email):
        raise HTTPException(status_code=400, detail="Invalid email format")
    if len(input_data.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_doc = {
        "name": input_data.name.strip(),
        "email": email,
        "password_hash": hash_password(input_data.password),
        "role": "user",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "total_scans": 0,
        "phishing_detected": 0,
        "legit_detected": 0,
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    set_auth_cookies(response, access_token, refresh_token)
    return {
        "id": user_id, "name": user_doc["name"], "email": email,
        "role": "user", "token": access_token
    }

@api_router.post("/auth/login")
async def login(input_data: LoginInput, request: Request, response: Response):
    email = input_data.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(input_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    set_auth_cookies(response, access_token, refresh_token)
    return {
        "id": user_id, "name": user.get("name", ""), "email": email,
        "role": user.get("role", "user"), "token": access_token
    }

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return user

@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user_id = str(user["_id"])
        new_access = create_access_token(user_id, user["email"])
        response.set_cookie(key="access_token", value=new_access, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
        return {"message": "Token refreshed"}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# --- ML Prediction ---
ml_model = None
ml_vectorizer = None

@api_router.post("/predict")
async def predict(input_data: PredictInput, request: Request):
    global ml_model, ml_vectorizer
    user = await get_current_user(request)
    message = input_data.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    if len(message) > 2000:
        raise HTTPException(status_code=400, detail="Message too long (max 2000 chars)")

    if ml_model is None or ml_vectorizer is None:
        ml_model, ml_vectorizer = load_model()

    result = predict_sms(message, ml_model, ml_vectorizer)

    # Save to history
    scan_doc = {
        "user_id": user["_id"],
        "message": message,
        "prediction": result["prediction"],
        "phishing_probability": result["phishing_probability"],
        "legitimate_probability": result["legitimate_probability"],
        "risk_level": result["risk_level"],
        "language_detected": result["language_detected"],
        "suspicious_keywords": result["suspicious_keywords"],
        "reasons": result["reasons"],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.scan_history.insert_one(scan_doc)

    # Update user stats
    update_fields = {"$inc": {"total_scans": 1}}
    if result["prediction"] == "phishing":
        update_fields["$inc"]["phishing_detected"] = 1
    else:
        update_fields["$inc"]["legit_detected"] = 1
    await db.users.update_one({"_id": ObjectId(user["_id"])}, update_fields)

    return result

# --- History ---
@api_router.get("/history")
async def get_history(request: Request):
    user = await get_current_user(request)
    history = await db.scan_history.find(
        {"user_id": user["_id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return history

@api_router.delete("/history")
async def clear_history(request: Request):
    user = await get_current_user(request)
    await db.scan_history.delete_many({"user_id": user["_id"]})
    await db.users.update_one(
        {"_id": ObjectId(user["_id"])},
        {"$set": {"total_scans": 0, "phishing_detected": 0, "legit_detected": 0}}
    )
    return {"message": "History cleared"}

# --- Profile & Stats ---
@api_router.get("/profile")
async def get_profile(request: Request):
    user = await get_current_user(request)
    return {
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "role": user.get("role", "user"),
        "created_at": user.get("created_at", ""),
        "total_scans": user.get("total_scans", 0),
        "phishing_detected": user.get("phishing_detected", 0),
        "legit_detected": user.get("legit_detected", 0),
    }

@api_router.get("/stats")
async def get_stats(request: Request):
    user = await get_current_user(request)
    return {
        "total_scans": user.get("total_scans", 0),
        "phishing_detected": user.get("phishing_detected", 0),
        "legit_detected": user.get("legit_detected", 0),
    }

@api_router.get("/model-metrics")
async def get_model_metrics():
    """Get ML model performance metrics."""
    import pickle
    metrics_path = Path(__file__).parent / "ml_models" / "metrics.pkl"
    if not metrics_path.exists():
        raise HTTPException(status_code=404, detail="Model metrics not found")
    with open(metrics_path, "rb") as f:
        metrics = pickle.load(f)
    return metrics

# --- Health check ---
@api_router.get("/")
async def root():
    return {"message": "SMS Phishing Detection API", "status": "running"}

# Include router
app.include_router(api_router)

# CORS - must come after router
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup events
@app.on_event("startup")
async def startup():
    global ml_model, ml_vectorizer
    # Create indexes
    await db.users.create_index("email", unique=True)
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "name": "Admin",
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "total_scans": 0, "phishing_detected": 0, "legit_detected": 0,
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
    # Load ML model
    try:
        ml_model, ml_vectorizer = load_model()
        logger.info("ML model loaded successfully")
    except Exception as e:
        logger.error(f"Error loading ML model: {e}")
    # Write test credentials
    os.makedirs("/app/memory", exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write(f"# Test Credentials\n\n")
        f.write(f"## Admin\n- Email: {admin_email}\n- Password: {admin_password}\n- Role: admin\n\n")
        f.write(f"## Auth Endpoints\n- POST /api/auth/register\n- POST /api/auth/login\n- POST /api/auth/logout\n- GET /api/auth/me\n- POST /api/auth/refresh\n\n")
        f.write(f"## Other Endpoints\n- POST /api/predict\n- GET /api/history\n- DELETE /api/history\n- GET /api/profile\n- GET /api/stats\n- GET /api/model-metrics\n")

@app.on_event("shutdown")
async def shutdown():
    client.close()

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)
