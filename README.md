# Docker Test Application

Простое Python приложение на Flask для тестирования Docker контейнеров.

## Описание

Приложение состоит из двух компонентов:
- **Backend (Flask)** - REST API сервер с эндпоинтами для работы с контейнером и математических операций
- **Frontend** - Веб-интерфейс для мониторинга и взаимодействия с Flask API

### Backend эндпоинты:
- `/` - Главная страница с информацией о контейнере
- `/health` - Проверка здоровья приложения (health check)
- `/info` - JSON информация о контейнере и окружении
- `/multiply?a=X&b=Y` - Умножение двух чисел
- `/divide?a=X&b=Y` - Деление двух чисел

### Frontend возможности:
- Мониторинг информации о контейнере
- Health check статус
- Интерактивный калькулятор (умножение и деление)
- История операций

## Требования

- Docker и Docker Compose установлены и запущены
- Python 3.11+ (для локального запуска без Docker)

## Быстрый старт с Docker Compose (Рекомендуется)

### 1. Запуск всех сервисов

```bash
docker-compose up -d
```

Эта команда:
- Соберет образы для backend и frontend
- Создаст сеть для связи между сервисами
- Запустит оба контейнера

### 2. Доступ к приложению

После запуска откройте в браузере:

- **Frontend (веб-интерфейс):** http://localhost:8080
- **Backend API:** http://localhost:5000

### 3. Просмотр логов

```bash
# Все сервисы
docker-compose logs -f

# Только backend
docker-compose logs -f backend

# Только frontend
docker-compose logs -f frontend
```

### 4. Остановка сервисов

```bash
docker-compose down
```

### 5. Пересборка образов

Если вы изменили код и хотите пересобрать образы:

```bash
docker-compose up -d --build
```

### 6. Остановка и удаление (с очисткой volumes)

```bash
docker-compose down -v
```

## Архитектура Docker Compose

Проект использует два сервиса:

1. **backend** (Flask)
   - Порт: 5000
   - Имя контейнера: `flask-backend`
   - Доступен внутри сети как `backend:5000`

2. **frontend** (Nginx + HTML/JS)
   - Порт: 8080
   - Имя контейнера: `flask-frontend`
   - Проксирует API запросы к backend через `/api/`

Оба сервиса находятся в одной Docker сети `app-network`, что позволяет им общаться по именам сервисов.

## Сборка Docker образа

### 1. Сборка образа

Выполните команду в директории проекта:

```bash
docker build -t docker-test-app .
```

Где:
- `docker build` - команда для сборки образа
- `-t docker-test-app` - имя образа (тег)
- `.` - текущая директория (контекст сборки)

### 2. Проверка созданного образа

Убедитесь, что образ создан:

```bash
docker images
```

Вы должны увидеть образ `docker-test-app` в списке.

## Запуск контейнера

### Базовый запуск

```bash
docker run -d -p 5000:5000 --name test-container docker-test-app
```

Где:
- `-d` - запуск в фоновом режиме (detached)
- `-p 5000:5000` - проброс порта (host:container)
- `--name test-container` - имя контейнера
- `docker-test-app` - имя образа

### Запуск с другим портом

```bash
docker run -d -p 8080:5000 --name test-container docker-test-app
```

В этом случае приложение будет доступно на `http://localhost:8080`

### Запуск с переменными окружения

```bash
docker run -d -p 5000:5000 -e PORT=5000 --name test-container docker-test-app
```

## Тестирование приложения

После запуска контейнера откройте в браузере:

- http://localhost:5000 - главная страница
- http://localhost:5000/health - проверка здоровья
- http://localhost:5000/info - JSON информация

Или используйте curl:

```bash
curl http://localhost:5000
curl http://localhost:5000/health
curl http://localhost:5000/info
```

## Управление контейнером

### Просмотр запущенных контейнеров

```bash
docker ps
```

### Просмотр логов

```bash
docker logs test-container
```

Или в реальном времени:

```bash
docker logs -f test-container
```

### Остановка контейнера

```bash
docker stop test-container
```

### Запуск остановленного контейнера

```bash
docker start test-container
```

### Удаление контейнера

```bash
docker rm test-container
```

Или с остановкой:

```bash
docker rm -f test-container
```

### Удаление образа

```bash
docker rmi docker-test-app
```

## Локальный запуск (без Docker)

Если хотите запустить приложение локально:

1. Создайте виртуальное окружение:

```bash
python -m venv venv
```

2. Активируйте виртуальное окружение:

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

3. Установите зависимости:

```bash
pip install -r requirements.txt
```

4. Запустите приложение:

```bash
python app.py
```

Приложение будет доступно на http://localhost:5000

## Структура проекта

```
VPe02_Docker/
├── app.py                  # Flask backend приложение
├── requirements.txt        # Зависимости Python
├── Dockerfile              # Dockerfile для backend
├── docker-compose.yml      # Конфигурация Docker Compose
├── .dockerignore           # Игнорируемые файлы при сборке
├── frontend/               # Frontend приложение
│   ├── index.html         # HTML интерфейс
│   ├── styles.css         # Стили
│   ├── app.js             # JavaScript логика
│   ├── Dockerfile         # Dockerfile для frontend
│   └── nginx.conf         # Конфигурация Nginx
└── README.md               # Документация
```

## Дополнительные команды Docker

### Просмотр истории образа

```bash
docker history docker-test-app
```

### Инспекция образа

```bash
docker inspect docker-test-app
```

### Инспекция контейнера

```bash
docker inspect test-container
```

### Выполнение команд внутри контейнера

```bash
docker exec -it test-container /bin/bash
```

### Просмотр использования ресурсов

```bash
docker stats test-container
```
