import os
import secrets
from datetime import datetime, timedelta

import boto3
from flask import Flask, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from rds import get_db_connection

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "change-this-secret-before-deployment")
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.getenv("COOKIE_SECURE", "false").lower() == "true",
    PERMANENT_SESSION_LIFETIME=timedelta(hours=2),
)

AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
SES_SENDER = os.getenv("SES_SENDER")
ses = boto3.client("ses", region_name=AWS_REGION)


def close_resources(cursor=None, conn=None):
    if cursor is not None:
        try:
            cursor.close()
        except Exception:
            app.logger.exception("Could not close database cursor")
    if conn is not None:
        try:
            conn.close()
        except Exception:
            app.logger.exception("Could not close database connection")


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "ecommerce-otp-auth"})


@app.get("/db-health")
def db_health():
    conn = cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(buffered=True)
        cursor.execute("SELECT 1")
        result = cursor.fetchone()
        if result:
            return jsonify({"status": "ok", "database": "connected"})
        return jsonify({"status": "error", "database": "query failed"}), 500
    except Exception:
        app.logger.exception("Database health check failed")
        return jsonify({"status": "error", "database": "unavailable"}), 500
    finally:
        close_resources(cursor, conn)


@app.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    required = ["username", "full_name", "email", "password"]
    if any(not isinstance(data.get(k), str) or not data[k].strip() for k in required):
        return jsonify({"error": "Username, full name, email and password are required"}), 400
    username = data["username"].strip()
    full_name = data["full_name"].strip()
    email = data["email"].strip().lower()
    password = data["password"]
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400
    if not SES_SENDER:
        return jsonify({"error": "SES_SENDER is not configured on the backend"}), 500

    otp = f"{secrets.randbelow(900000) + 100000:06d}"
    expiry = datetime.utcnow() + timedelta(minutes=5)
    conn = cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(buffered=True)
        cursor.execute(
            "INSERT INTO users (username, full_name, email, password, otp_code, otp_expiry, is_verified) VALUES (%s,%s,%s,%s,%s,%s,FALSE)",
            (username, full_name, email, generate_password_hash(password), otp, expiry),
        )
        # Send the email before committing. If SES fails, the insert is rolled back.
        ses.send_email(
            Source=SES_SENDER,
            Destination={"ToAddresses": [email]},
            Message={
                "Subject": {"Data": "Your CloudCart verification code"},
                "Body": {"Text": {"Data": f"Hello {full_name},\n\nYour CloudCart OTP is {otp}. It expires in 5 minutes."}},
            },
        )
        conn.commit()
        return jsonify({"message": "OTP sent to your email. Please verify your account."}), 201
    except Exception as exc:
        if conn:
            try: conn.rollback()
            except Exception: app.logger.exception("Registration rollback failed")
        app.logger.exception("Registration failed")
        # Duplicate username/email is usually a MySQL integrity error.
        return jsonify({"error": "Registration failed. Username or email may already exist, or SES email delivery failed."}), 409
    finally:
        close_resources(cursor, conn)


@app.post("/verify-otp")
def verify_otp():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip().lower()
    otp = data.get("otp", "").strip()
    if not email or not otp:
        return jsonify({"error": "Email and OTP are required"}), 400
    conn = cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True, buffered=True)
        cursor.execute("SELECT id, otp_code, otp_expiry, is_verified FROM users WHERE email=%s", (email,))
        user = cursor.fetchone()
        if not user:
            return jsonify({"error": "User not found"}), 404
        if user["is_verified"]:
            return jsonify({"message": "Account is already verified"}), 200
        if not user["otp_code"] or user["otp_code"] != otp:
            return jsonify({"error": "Invalid OTP"}), 400
        if not user["otp_expiry"] or user["otp_expiry"] < datetime.utcnow():
            return jsonify({"error": "OTP expired. Please register again."}), 400
        cursor.execute("UPDATE users SET is_verified=TRUE, otp_code=NULL, otp_expiry=NULL WHERE id=%s", (user["id"],))
        conn.commit()
        return jsonify({"message": "Email verified successfully. You can now sign in."}), 200
    except Exception:
        if conn:
            try: conn.rollback()
            except Exception: app.logger.exception("OTP rollback failed")
        app.logger.exception("OTP verification failed")
        return jsonify({"error": "OTP verification failed"}), 500
    finally:
        close_resources(cursor, conn)


@app.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400
    conn = cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True, buffered=True)
        cursor.execute("SELECT id, username, full_name, email, password, is_verified FROM users WHERE email=%s", (email,))
        user = cursor.fetchone()
        if not user or not check_password_hash(user["password"], password):
            return jsonify({"error": "Incorrect email or password"}), 401
        if not user["is_verified"]:
            return jsonify({"error": "Please verify your email with OTP before signing in"}), 403
        session.clear()
        session.permanent = True
        session["user_id"] = user["id"]
        return jsonify({"message": "Signed in successfully", "user": {"username": user["username"], "full_name": user["full_name"], "email": user["email"]}}), 200
    except Exception:
        app.logger.exception("Login failed")
        return jsonify({"error": "Login failed"}), 500
    finally:
        close_resources(cursor, conn)


@app.get("/me")
def me():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Not signed in"}), 401
    conn = cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True, buffered=True)
        cursor.execute("SELECT username, full_name, email FROM users WHERE id=%s AND is_verified=TRUE", (user_id,))
        user = cursor.fetchone()
        if not user:
            session.clear()
            return jsonify({"error": "User session is no longer valid"}), 401
        return jsonify({"user": user}), 200
    except Exception:
        app.logger.exception("Session lookup failed")
        return jsonify({"error": "Could not load account"}), 500
    finally:
        close_resources(cursor, conn)


@app.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Signed out successfully"}), 200


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
