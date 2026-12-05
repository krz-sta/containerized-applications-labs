from flask import Flask
import os, redis, psycopg2
app = Flask(__name__)

@app.route("/")
def index():
    return "Full stack OK: nginx -> app"

@app.route("/health")
def health():
    return "ok"

@app.route("/db")
def db():
    url = os.environ.get("DATABASE_URL", "")
    # postgresql://postgres:pass@db:5432/myapp
    try:
        conn = psycopg2.connect(url)
        conn.close()
        return "db connected"
    except Exception as e:
        return f"db error: {e}", 500

@app.route("/cache")
def cache():
    try:
        r = redis.from_url(os.environ.get("REDIS_URL", "redis://cache:6379"))
        r.ping()
        return "cache ok"
    except Exception as e:
        return f"cache error: {e}", 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
