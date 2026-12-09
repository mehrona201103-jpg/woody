FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

# Node.js нужен Woody Code, чтобы запускать Node-проекты пользователей
RUN apt-get update && apt-get install -y --no-install-recommends nodejs npm && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
RUN mkdir -p /app/data/shared

# Порт берётся из PORT внутри backend/run.py (без подстановки в оболочке)
CMD ["python", "-m", "backend.run"]
