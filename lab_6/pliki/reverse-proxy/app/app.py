from flask import Flask
import os
app = Flask(__name__)

@app.route('/')
def hello():
    return f"<h1>Hello from {os.uname().nodename}</h1>"

@app.route('/api/data')
def data():
    return {"message": "API response", "host": os.uname().nodename}

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
