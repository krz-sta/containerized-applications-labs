from flask import Flask, jsonify, request
import os, datetime

app = Flask(__name__)
tasks = []

@app.route('/')
def index():
    return '<h1>Task Manager API</h1><p>Endpoints: /api/tasks (GET, POST)</p>'

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    return jsonify(tasks)

@app.route('/api/tasks', methods=['POST'])
def add_task():
    data = request.get_json()
    task = {"id": len(tasks)+1, "title": data.get("title"), "created": str(datetime.datetime.now())}
    tasks.append(task)
    return jsonify(task), 201

@app.route('/health')
def health():
    return jsonify({"status": "ok", "hostname": os.uname().nodename})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
