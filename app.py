"""
Простое Flask приложение для тестирования Docker контейнера
"""
from flask import Flask, jsonify, request
import os
import socket
from datetime import datetime

app = Flask(__name__)

# Добавляем CORS заголовки для поддержки запросов из браузера
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
    return response

@app.route('/')
def index():
    """Главная страница с информацией о контейнере"""
    hostname = socket.gethostname()
    return f"""
    <h1>Docker Container Test App</h1>
    <h2>Информация о контейнере:</h2>
    <ul>
        <li><strong>Hostname:</strong> {hostname}</li>
        <li><strong>Python версия:</strong> {os.sys.version.split()[0]}</li>
        <li><strong>Время запуска:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</li>
    </ul>
    <h2>Доступные эндпоинты:</h2>
    <ul>
        <li><a href="/">/</a> - Главная страница</li>
        <li><a href="/health">/health</a> - Проверка здоровья</li>
        <li><a href="/info">/info</a> - JSON информация о контейнере</li>
        <li><a href="/multiply?a=5&b=3">/multiply?a=5&b=3</a> - Умножение двух чисел</li>
        <li><a href="/divide?a=10&b=2">/divide?a=10&b=2</a> - Деление двух чисел</li>
    </ul>
    """

@app.route('/health')
def health():
    """Эндпоинт для проверки здоровья приложения"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/info')
def info():
    """Возвращает JSON с информацией о контейнере"""
    return jsonify({
        'hostname': socket.gethostname(),
        'python_version': os.sys.version.split()[0],
        'environment': dict(os.environ),
        'timestamp': datetime.now().isoformat()
    })

@app.route('/multiply')
def multiply():
    """Умножение двух чисел. Параметры: a и b"""
    try:
        a = float(request.args.get('a', 0))
        b = float(request.args.get('b', 0))
        result = a * b
        return jsonify({
            'operation': 'multiplication',
            'a': a,
            'b': b,
            'result': result
        }), 200
    except ValueError:
        return jsonify({
            'error': 'Invalid parameters. Please provide numeric values for a and b.',
            'example': '/multiply?a=5&b=3'
        }), 400

@app.route('/divide')
def divide():
    """Деление двух чисел. Параметры: a и b"""
    try:
        a = float(request.args.get('a', 0))
        b = float(request.args.get('b', 1))
        
        if b == 0:
            return jsonify({
                'error': 'Division by zero is not allowed',
                'a': a,
                'b': b
            }), 400
        
        result = a / b
        return jsonify({
            'operation': 'division',
            'a': a,
            'b': b,
            'result': result
        }), 200
    except ValueError:
        return jsonify({
            'error': 'Invalid parameters. Please provide numeric values for a and b.',
            'example': '/divide?a=10&b=2'
        }), 400

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
