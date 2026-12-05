from flask import Flask
import os
app = Flask(__name__)

@app.route('/')
def hello():
    env = os.getenv('ENVIRONMENT', 'unknown')
    debug = os.getenv('DEBUG', 'false')
    return f"<h1>Environment: {env}</h1><p>Debug: {debug}</p>"

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=os.getenv('DEBUG', 'false').lower() == 'true')
