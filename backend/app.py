from flask import Flask, request, jsonify
from rds import get_db_connection



app = Flask(__name__)


@app.get("/health")
def health():
    return jsonify({"status": "ok", "service": "ecommerce-otp-auth"})


@app.get("/db-health")
def db_health():
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        cursor.fetchone()
        return jsonify({"status": "ok", "database": "connected"})
    except Exception as exc:
        app.logger.exception("Database health check failed")
        return jsonify({"status": "error", "database": "unavailable"}), 500
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@app.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    required = ["username", "full_name", "email", "password"]
    missing = [field for field in required if not data.get(field)]
    if missing:
        return jsonify({"error": "Missing required fields", "fields": missing}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (username, full_name, email, password) VALUES (%s, %s, %s, %s)",
            (data["username"], data["full_name"], data["email"], data["password"]),
        )
        conn.commit()
        return jsonify({"message": "User registered", "user_id": cursor.lastrowid}), 201
    except Exception as exc:
        app.logger.exception("Registration failed")
        return jsonify({"error": "Could not register user. Username or email may already exist."}), 409
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


if __name__ == "__main__":
    # For development only. In production, run behind a WSGI server.
    app.run(host="0.0.0.0", port=5000, debug=False)
