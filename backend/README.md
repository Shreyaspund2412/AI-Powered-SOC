# AI-SOC Backend

FastAPI + Motor (MongoDB) + Machine Learning backend for **AI-SOC: Intelligent Threat Detection & Incident Response**.

## Environment Setup

1. Copy `.env.example` to `.env` and configure secrets (`JWT_SECRET`, `MONGO_URI`, etc.):
   ```bash
   cp .env.example .env
   ```

2. Create & activate a virtual environment, then install dependencies:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate

   pip install -r requirements.txt
   ```

## Running the Backend

### Local Development (Uvicorn with hot reload)
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- API Docs (Swagger UI): http://localhost:8000/docs
- Health Check: http://localhost:8000/api/health

### Docker Compose (Backend + MongoDB)
```bash
docker compose up --build
```
- `backend` runs on port `8000` with hot reload mounted from `./`.
- `mongo` runs on port `27017` backed by the `mongo_data` named volume.

## Running Tests

```bash
pytest -v
```

## Dashboard Financial Loss Formula

Estimated financial loss displayed on the dashboard is computed as:

```text
Estimated Financial Loss = (BI / 100) * asset_value
```

where `BI` is the Business Impact score (`0-100`) and `asset_value` is the USD valuation of the target asset in the CMDB.
