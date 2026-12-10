# Qurilish Smeta Pro

Xona va bino o‘lchamlaridan kelib chiqib qurilish materiallari sarfi, narxi va umumiy smetasini hisoblovchi professional full-stack platforma.

## 📁 Papka va Fayllar Tuzilmasi

```text
project-name/
├── frontend/             # React + TypeScript UI
├── backend/              # Python + FastAPI backend
├── data/                 # Raw, processed datasets va litsenziya
├── ml/                   # ML cost adjustment notebooks va inference skriptlari
├── database/             # PostgreSQL schema.sql va ER diagramma
├── tests/                # Unit, API va ML testlari
├── docs/                 # TZ, algoritm va API hujjatlari
├── .env.example          # Sozlamalar namunasi
├── docker-compose.yml    # Docker orqali to'liq ishga tushirish
└── README.md
```

## 🚀 Ishga tushirish

### Docker orqali (Tavsiya etiladi):
```bash
docker-compose up --build
```

### Manual ishga tushirish:
1. **Backend:**
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 🧪 Testlarni bajarish
```bash
pytest
```

## 📄 Litsenziya
MIT License
