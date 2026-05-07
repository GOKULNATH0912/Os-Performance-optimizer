FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ backend/
COPY scripts/ scripts/
COPY models/ models/
COPY database/ database/
COPY frontend/ frontend/

EXPOSE 5000

CMD ["python", "-m", "backend.app"]
